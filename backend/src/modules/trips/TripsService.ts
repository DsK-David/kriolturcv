import type { TripsRepository } from "./TripsRepository";
import {
  DEFAULT_TRIP_DAYS,
  MAX_DAYS_PER_TRIP,
  MAX_NOTE_LENGTH,
  MAX_STOPS_PER_DAY,
  MAX_TITLE_LENGTH,
  MAX_TRIPS_PER_USER,
  isPermutationOf,
  isValidIsoDate,
} from "./trips.rules";
import type { TripDetail, TripPatch, TripSummary } from "./trips.types";

export class TripNotFoundError extends Error {}
export class DayNotFoundError extends Error {}
export class StopNotFoundError extends Error {}
export class PlaceNotFoundError extends Error {}
export class DuplicateStopError extends Error {}
export class InvalidInputError extends Error {}
export class LimitReachedError extends Error {
  constructor(readonly limit: "trips" | "days" | "stops", message: string) {
    super(message);
  }
}

function cleanTitle(value: unknown): string {
  const title = typeof value === "string" ? value.trim() : "";
  if (title.length < 1 || title.length > MAX_TITLE_LENGTH) {
    throw new InvalidInputError(`O título deve ter entre 1 e ${MAX_TITLE_LENGTH} caracteres`);
  }
  return title;
}

function cleanNote(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || value.trim().length > MAX_NOTE_LENGTH) {
    throw new InvalidInputError(`A nota deve ter até ${MAX_NOTE_LENGTH} caracteres`);
  }
  return value.trim() || null;
}

function cleanDate(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (!isValidIsoDate(value)) throw new InvalidInputError("A data deve estar no formato AAAA-MM-DD");
  return value;
}

/**
 * Itinerary rules. Every operation is scoped to the logged-in user: a trip,
 * day or stop that belongs to someone else is reported as "not found" (404),
 * never "forbidden", so ids can't be used to probe other people's data.
 */
export class TripsService {
  constructor(private readonly repository: TripsRepository) {}

  list(userId: number): Promise<TripSummary[]> {
    return this.repository.listByUser(userId);
  }

  async create(userId: number, input: { title: unknown; startDate?: unknown; days?: unknown }): Promise<TripDetail> {
    const title = cleanTitle(input.title);
    const startDate = cleanDate(input.startDate);
    const days = input.days === undefined ? DEFAULT_TRIP_DAYS : Number(input.days);
    if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS_PER_TRIP) {
      throw new InvalidInputError(`O roteiro deve ter entre 1 e ${MAX_DAYS_PER_TRIP} dias`);
    }
    if ((await this.repository.countByUser(userId)) >= MAX_TRIPS_PER_USER) {
      throw new LimitReachedError("trips", `Podes ter até ${MAX_TRIPS_PER_USER} roteiros`);
    }
    const tripId = await this.repository.createWithDays({ userId, title, startDate, days });
    return this.detail(userId, tripId);
  }

  async detail(userId: number, tripId: number): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    const detail = await this.repository.getDetail(tripId);
    if (!detail) throw new TripNotFoundError();
    return detail;
  }

  async update(userId: number, tripId: number, input: { title?: unknown; startDate?: unknown }): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    const patch: TripPatch = {};
    if (input.title !== undefined) patch.title = cleanTitle(input.title);
    if (input.startDate !== undefined) patch.startDate = cleanDate(input.startDate);
    if (Object.keys(patch).length === 0) throw new InvalidInputError("Nada para atualizar");
    await this.repository.updateTrip(tripId, patch);
    return this.detail(userId, tripId);
  }

  async remove(userId: number, tripId: number): Promise<void> {
    await this.ownedTrip(userId, tripId);
    await this.repository.deleteTrip(tripId);
  }

  async addDay(userId: number, tripId: number): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    if ((await this.repository.countDays(tripId)) >= MAX_DAYS_PER_TRIP) {
      throw new LimitReachedError("days", `Um roteiro pode ter até ${MAX_DAYS_PER_TRIP} dias`);
    }
    await this.repository.addDay(tripId);
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  async removeDay(userId: number, tripId: number, dayId: number): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    if (!(await this.repository.dayBelongsToTrip(tripId, dayId))) throw new DayNotFoundError();
    if ((await this.repository.countDays(tripId)) <= 1) {
      throw new InvalidInputError("Um roteiro precisa de pelo menos 1 dia");
    }
    await this.repository.runInTransaction((trx) => this.repository.removeDay(trx, tripId, dayId));
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  async addStop(userId: number, tripId: number, dayId: number, input: { placeId: unknown; note?: unknown }): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    if (!(await this.repository.dayBelongsToTrip(tripId, dayId))) throw new DayNotFoundError();
    const placeId = Number(input.placeId);
    if (!Number.isInteger(placeId) || placeId < 1) throw new InvalidInputError("Lugar inválido");
    const note = cleanNote(input.note);
    if (!(await this.repository.placeExists(placeId))) throw new PlaceNotFoundError();
    if (await this.repository.hasPlaceInDay(dayId, placeId)) throw new DuplicateStopError();
    if ((await this.repository.countStops(dayId)) >= MAX_STOPS_PER_DAY) {
      throw new LimitReachedError("stops", `Um dia pode ter até ${MAX_STOPS_PER_DAY} lugares`);
    }
    await this.repository.addStop(dayId, placeId, note);
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  /** Edits a stop's note and/or moves it to another day of the same trip (it lands last there). */
  async updateStop(userId: number, tripId: number, stopId: number, input: { note?: unknown; dayId?: unknown }): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    const stop = await this.repository.findStop(tripId, stopId);
    if (!stop) throw new StopNotFoundError();
    if (input.note === undefined && input.dayId === undefined) throw new InvalidInputError("Nada para atualizar");

    if (input.note !== undefined) await this.repository.updateStopNote(stopId, cleanNote(input.note));

    if (input.dayId !== undefined) {
      const toDayId = Number(input.dayId);
      if (!Number.isInteger(toDayId) || !(await this.repository.dayBelongsToTrip(tripId, toDayId))) throw new DayNotFoundError();
      if (toDayId !== stop.dayId) {
        if (await this.repository.stopPlaceIsInDay(stopId, toDayId)) throw new DuplicateStopError();
        if ((await this.repository.countStops(toDayId)) >= MAX_STOPS_PER_DAY) {
          throw new LimitReachedError("stops", `Um dia pode ter até ${MAX_STOPS_PER_DAY} lugares`);
        }
        await this.repository.runInTransaction((trx) => this.repository.moveStop(trx, stop, toDayId));
      }
    }
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  async reorderStops(userId: number, tripId: number, dayId: number, stopIds: unknown): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    if (!(await this.repository.dayBelongsToTrip(tripId, dayId))) throw new DayNotFoundError();
    const requested = Array.isArray(stopIds) ? stopIds.map(Number) : null;
    if (!requested || requested.some((id) => !Number.isInteger(id))) throw new InvalidInputError("Ordem inválida");
    if (!isPermutationOf(requested, await this.repository.listStopIds(dayId))) {
      throw new InvalidInputError("A ordem deve conter exatamente os lugares deste dia");
    }
    await this.repository.runInTransaction((trx) => this.repository.setStopOrder(trx, dayId, requested));
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  async removeStop(userId: number, tripId: number, stopId: number): Promise<TripDetail> {
    await this.ownedTrip(userId, tripId);
    const stop = await this.repository.findStop(tripId, stopId);
    if (!stop) throw new StopNotFoundError();
    await this.repository.runInTransaction((trx) => this.repository.deleteStop(trx, stop));
    await this.repository.touchTrip(tripId);
    return this.detail(userId, tripId);
  }

  private async ownedTrip(userId: number, tripId: number): Promise<void> {
    const trip = await this.repository.findTrip(tripId);
    if (!trip || trip.userId !== userId) throw new TripNotFoundError();
  }
}
