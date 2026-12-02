import type { Knex } from "knex";
import { db } from "../../database/connection";
import type { CreateTripInput, StopRow, TripDay, TripDetail, TripPatch, TripRow, TripStop, TripSummary } from "./trips.types";

/**
 * Port the service depends on — never `db()` directly. Every method that
 * receives a `trx` takes part in the caller's transaction.
 */
export interface TripsRepository {
  runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T>;

  listByUser(userId: number): Promise<TripSummary[]>;
  countByUser(userId: number): Promise<number>;
  createWithDays(input: CreateTripInput): Promise<number>;
  findTrip(tripId: number): Promise<TripRow | undefined>;
  getDetail(tripId: number): Promise<TripDetail | undefined>;
  updateTrip(tripId: number, patch: TripPatch): Promise<void>;
  deleteTrip(tripId: number): Promise<void>;

  countDays(tripId: number): Promise<number>;
  addDay(tripId: number): Promise<number>;
  dayBelongsToTrip(tripId: number, dayId: number): Promise<boolean>;
  removeDay(trx: Knex.Transaction, tripId: number, dayId: number): Promise<void>;

  placeExists(placeId: number): Promise<boolean>;
  countStops(dayId: number): Promise<number>;
  hasPlaceInDay(dayId: number, placeId: number): Promise<boolean>;
  /** Is the place of this stop already present in `dayId`? (guards moving a stop onto a duplicate) */
  stopPlaceIsInDay(stopId: number, dayId: number): Promise<boolean>;
  addStop(dayId: number, placeId: number, note: string | null): Promise<number>;
  findStop(tripId: number, stopId: number): Promise<StopRow | undefined>;
  listStopIds(dayId: number): Promise<number[]>;
  updateStopNote(stopId: number, note: string | null): Promise<void>;
  moveStop(trx: Knex.Transaction, stop: StopRow, toDayId: number): Promise<void>;
  setStopOrder(trx: Knex.Transaction, dayId: number, orderedStopIds: number[]): Promise<void>;
  deleteStop(trx: Knex.Transaction, stop: StopRow): Promise<void>;
  touchTrip(tripId: number): Promise<void>;
}

const DATE_SQL = "DATE_FORMAT(trips.start_date, '%Y-%m-%d')";

export class KnexTripsRepository implements TripsRepository {
  runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return db.transaction(fn);
  }

  async listByUser(userId: number): Promise<TripSummary[]> {
    const rows = await db("trips")
      .where("trips.user_id", userId)
      .select(
        "trips.id",
        "trips.title",
        "trips.updated_at",
        db.raw(`${DATE_SQL} as start_date`),
        db.raw("(SELECT COUNT(*) FROM trip_days d WHERE d.trip_id = trips.id) AS day_count"),
        db.raw(
          "(SELECT COUNT(*) FROM trip_stops s JOIN trip_days d ON d.id = s.trip_day_id WHERE d.trip_id = trips.id) AS stop_count"
        ),
        db.raw(
          `(SELECT p.image_url FROM trip_stops s
              JOIN trip_days d ON d.id = s.trip_day_id
              JOIN tourist_places p ON p.id = s.place_id
             WHERE d.trip_id = trips.id
             ORDER BY d.day_number, s.position LIMIT 1) AS cover_image`
        )
      )
      .orderBy("trips.updated_at", "desc");

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      startDate: row.start_date ?? null,
      dayCount: Number(row.day_count),
      stopCount: Number(row.stop_count),
      coverImage: row.cover_image ?? null,
      updatedAt: new Date(row.updated_at).toISOString(),
    }));
  }

  async countByUser(userId: number): Promise<number> {
    const row = await db("trips").where({ user_id: userId }).count("* as count").first();
    return Number(row?.count ?? 0);
  }

  createWithDays(input: CreateTripInput): Promise<number> {
    return db.transaction(async (trx) => {
      const [tripId] = await trx("trips").insert({
        user_id: input.userId,
        title: input.title,
        start_date: input.startDate,
      });
      const days = Array.from({ length: input.days }, (_, index) => ({ trip_id: tripId, day_number: index + 1 }));
      await trx("trip_days").insert(days);
      return tripId;
    });
  }

  async findTrip(tripId: number): Promise<TripRow | undefined> {
    const row = await db("trips").where({ id: tripId }).first("id", "user_id");
    return row ? { id: row.id, userId: row.user_id } : undefined;
  }

  async getDetail(tripId: number): Promise<TripDetail | undefined> {
    const trip = await db("trips")
      .where({ id: tripId })
      .first("id", "title", db.raw(`${DATE_SQL} as start_date`));
    if (!trip) return undefined;

    const dayRows = await db("trip_days").where({ trip_id: tripId }).orderBy("day_number").select("id", "day_number");
    const stopRows = dayRows.length
      ? await db("trip_stops")
          .join("tourist_places", "tourist_places.id", "trip_stops.place_id")
          .whereIn(
            "trip_stops.trip_day_id",
            dayRows.map((day) => day.id)
          )
          .orderBy("trip_stops.position")
          .select(
            "trip_stops.id",
            "trip_stops.trip_day_id",
            "trip_stops.position",
            "trip_stops.note",
            "tourist_places.id as place_id",
            "tourist_places.name",
            "tourist_places.island",
            "tourist_places.category",
            "tourist_places.latitude",
            "tourist_places.longitude",
            "tourist_places.image_url"
          )
      : [];

    const stopsByDay = new Map<number, TripStop[]>();
    for (const row of stopRows) {
      const stop: TripStop = {
        id: row.id,
        position: row.position,
        note: row.note ?? null,
        place: {
          id: row.place_id,
          name: row.name,
          island: row.island,
          category: row.category,
          latitude: Number(row.latitude),
          longitude: Number(row.longitude),
          imageUrl: row.image_url,
        },
      };
      stopsByDay.set(row.trip_day_id, [...(stopsByDay.get(row.trip_day_id) ?? []), stop]);
    }

    const days: TripDay[] = dayRows.map((day) => ({
      id: day.id,
      dayNumber: day.day_number,
      stops: stopsByDay.get(day.id) ?? [],
    }));

    return { id: trip.id, title: trip.title, startDate: trip.start_date ?? null, days };
  }

  async updateTrip(tripId: number, patch: TripPatch): Promise<void> {
    const values: Record<string, unknown> = { updated_at: db.fn.now() };
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.startDate !== undefined) values.start_date = patch.startDate;
    await db("trips").where({ id: tripId }).update(values);
  }

  async deleteTrip(tripId: number): Promise<void> {
    await db("trips").where({ id: tripId }).del();
  }

  async countDays(tripId: number): Promise<number> {
    const row = await db("trip_days").where({ trip_id: tripId }).count("* as count").first();
    return Number(row?.count ?? 0);
  }

  async addDay(tripId: number): Promise<number> {
    const row = await db("trip_days").where({ trip_id: tripId }).max("day_number as max").first();
    const [id] = await db("trip_days").insert({ trip_id: tripId, day_number: Number(row?.max ?? 0) + 1 });
    return id;
  }

  async dayBelongsToTrip(tripId: number, dayId: number): Promise<boolean> {
    return Boolean(await db("trip_days").where({ id: dayId, trip_id: tripId }).first("id"));
  }

  async removeDay(trx: Knex.Transaction, tripId: number, dayId: number): Promise<void> {
    const day = await trx("trip_days").where({ id: dayId, trip_id: tripId }).first("day_number");
    if (!day) return;
    await trx("trip_days").where({ id: dayId }).del();
    // Close the gap so days stay 1..n. Ascending order keeps the unique index happy while shifting.
    await trx.raw(
      "UPDATE trip_days SET day_number = day_number - 1 WHERE trip_id = ? AND day_number > ? ORDER BY day_number ASC",
      [tripId, day.day_number]
    );
  }

  async placeExists(placeId: number): Promise<boolean> {
    return Boolean(await db("tourist_places").where({ id: placeId }).first("id"));
  }

  async countStops(dayId: number): Promise<number> {
    const row = await db("trip_stops").where({ trip_day_id: dayId }).count("* as count").first();
    return Number(row?.count ?? 0);
  }

  async hasPlaceInDay(dayId: number, placeId: number): Promise<boolean> {
    return Boolean(await db("trip_stops").where({ trip_day_id: dayId, place_id: placeId }).first("id"));
  }

  async stopPlaceIsInDay(stopId: number, dayId: number): Promise<boolean> {
    const row = await db("trip_stops as a")
      .join("trip_stops as b", "b.place_id", "a.place_id")
      .where("a.id", stopId)
      .andWhere("b.trip_day_id", dayId)
      .first("b.id");
    return Boolean(row);
  }

  async addStop(dayId: number, placeId: number, note: string | null): Promise<number> {
    const row = await db("trip_stops").where({ trip_day_id: dayId }).max("position as max").first();
    const [id] = await db("trip_stops").insert({
      trip_day_id: dayId,
      place_id: placeId,
      position: Number(row?.max ?? 0) + 1,
      note,
    });
    return id;
  }

  async findStop(tripId: number, stopId: number): Promise<StopRow | undefined> {
    const row = await db("trip_stops")
      .join("trip_days", "trip_days.id", "trip_stops.trip_day_id")
      .where({ "trip_stops.id": stopId, "trip_days.trip_id": tripId })
      .first("trip_stops.id", "trip_stops.trip_day_id", "trip_stops.position");
    return row ? { id: row.id, dayId: row.trip_day_id, position: row.position } : undefined;
  }

  async listStopIds(dayId: number): Promise<number[]> {
    const rows = await db("trip_stops").where({ trip_day_id: dayId }).orderBy("position").select("id");
    return rows.map((row) => row.id);
  }

  async updateStopNote(stopId: number, note: string | null): Promise<void> {
    await db("trip_stops").where({ id: stopId }).update({ note, updated_at: db.fn.now() });
  }

  async moveStop(trx: Knex.Transaction, stop: StopRow, toDayId: number): Promise<void> {
    const max = await trx("trip_stops").where({ trip_day_id: toDayId }).max("position as max").first();
    await trx("trip_stops")
      .where({ id: stop.id })
      .update({ trip_day_id: toDayId, position: Number(max?.max ?? 0) + 1, updated_at: trx.fn.now() });
    // Close the gap left in the day the stop came from.
    await trx("trip_stops").where({ trip_day_id: stop.dayId }).andWhere("position", ">", stop.position).decrement("position", 1);
  }

  async setStopOrder(trx: Knex.Transaction, dayId: number, orderedStopIds: number[]): Promise<void> {
    for (let index = 0; index < orderedStopIds.length; index++) {
      await trx("trip_stops")
        .where({ id: orderedStopIds[index], trip_day_id: dayId })
        .update({ position: index + 1, updated_at: trx.fn.now() });
    }
  }

  async deleteStop(trx: Knex.Transaction, stop: StopRow): Promise<void> {
    await trx("trip_stops").where({ id: stop.id }).del();
    await trx("trip_stops").where({ trip_day_id: stop.dayId }).andWhere("position", ">", stop.position).decrement("position", 1);
  }

  async touchTrip(tripId: number): Promise<void> {
    await db("trips").where({ id: tripId }).update({ updated_at: db.fn.now() });
  }
}
