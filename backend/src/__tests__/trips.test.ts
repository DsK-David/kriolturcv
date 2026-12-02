import request from "supertest";
import app from "../app";
import { db } from "../database/connection";
import { createTestUser } from "./helpers/auth";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

async function somePlaceIds(count: number): Promise<number[]> {
  const rows = await db("tourist_places").orderBy("id").limit(count).select("id");
  return rows.map((row) => row.id);
}

describe("trips (roteiros)", () => {
  let owner: { token: string; userId: number };
  let stranger: { token: string; userId: number };
  const createdTripIds: number[] = [];

  beforeAll(async () => {
    owner = await createTestUser();
    stranger = await createTestUser();
  });

  afterAll(async () => {
    if (createdTripIds.length) await db("trips").whereIn("id", createdTripIds).del();
    await db.destroy();
  });

  async function createTrip(body: Record<string, unknown> = { title: "Santiago em 3 dias", days: 3 }) {
    const response = await request(app).post("/api/trips").set(auth(owner.token)).send(body);
    if (response.status === 201) createdTripIds.push(response.body.id);
    return response;
  }

  it("requires login on every route", async () => {
    for (const [method, path] of [
      ["get", "/api/trips"],
      ["post", "/api/trips"],
      ["get", "/api/trips/1"],
      ["delete", "/api/trips/1"],
    ] as const) {
      const response = await request(app)[method](path);
      expect(response.status).toBe(401);
    }
  });

  it("creates a trip with the requested number of empty days", async () => {
    const response = await createTrip({ title: "  Fim de semana  ", days: 2, startDate: "2027-01-15" });
    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Fim de semana");
    expect(response.body.startDate).toBe("2027-01-15");
    expect(response.body.days.map((day: { dayNumber: number }) => day.dayNumber)).toEqual([1, 2]);
    expect(response.body.days[0].stops).toEqual([]);
  });

  it("defaults to 3 days and rejects bad input", async () => {
    expect((await createTrip({ title: "Sem dias" })).body.days).toHaveLength(3);
    for (const body of [{}, { title: "" }, { title: "x".repeat(121) }, { title: "ok", days: 0 }, { title: "ok", days: 15 }, { title: "ok", days: 1.5 }, { title: "ok", startDate: "2027-02-31" }, { title: "ok", startDate: "15/01/2027" }]) {
      const response = await request(app).post("/api/trips").set(auth(owner.token)).send(body);
      expect(response.status).toBe(400);
    }
  });

  it("lists only my trips, newest activity first, with counts and a cover", async () => {
    const [placeId] = await somePlaceIds(1);
    const created = await createTrip({ title: "Com lugar", days: 2 });
    await request(app).post(`/api/trips/${created.body.id}/days/${created.body.days[0].id}/stops`).set(auth(owner.token)).send({ placeId });

    const mine = await request(app).get("/api/trips").set(auth(owner.token));
    expect(mine.status).toBe(200);
    const trip = mine.body.trips.find((t: { id: number }) => t.id === created.body.id);
    expect(trip).toMatchObject({ title: "Com lugar", dayCount: 2, stopCount: 1 });
    expect(typeof trip.coverImage).toBe("string");

    const theirs = await request(app).get("/api/trips").set(auth(stranger.token));
    expect(theirs.body.trips).toEqual([]);
  });

  it("hides other people's trips behind 404 on every operation", async () => {
    const created = await createTrip();
    const tripId = created.body.id;
    const dayId = created.body.days[0].id;
    const [placeId] = await somePlaceIds(1);
    const s = auth(stranger.token);

    expect((await request(app).get(`/api/trips/${tripId}`).set(s)).status).toBe(404);
    expect((await request(app).patch(`/api/trips/${tripId}`).set(s).send({ title: "x" })).status).toBe(404);
    expect((await request(app).delete(`/api/trips/${tripId}`).set(s)).status).toBe(404);
    expect((await request(app).post(`/api/trips/${tripId}/days`).set(s)).status).toBe(404);
    expect((await request(app).post(`/api/trips/${tripId}/days/${dayId}/stops`).set(s).send({ placeId })).status).toBe(404);
    // …and nothing changed
    const still = await request(app).get(`/api/trips/${tripId}`).set(auth(owner.token));
    expect(still.body.title).toBe("Santiago em 3 dias");
  });

  it("does not let a day or stop id from another trip leak through", async () => {
    const first = await createTrip();
    const second = await createTrip({ title: "Outro", days: 1 });
    const [placeId] = await somePlaceIds(1);
    const o = auth(owner.token);

    const foreignDay = second.body.days[0].id;
    expect((await request(app).post(`/api/trips/${first.body.id}/days/${foreignDay}/stops`).set(o).send({ placeId })).status).toBe(404);
    expect((await request(app).delete(`/api/trips/${first.body.id}/days/${foreignDay}`).set(o)).status).toBe(404);

    const added = await request(app).post(`/api/trips/${second.body.id}/days/${foreignDay}/stops`).set(o).send({ placeId });
    const foreignStop = added.body.days[0].stops[0].id;
    expect((await request(app).delete(`/api/trips/${first.body.id}/stops/${foreignStop}`).set(o)).status).toBe(404);
    expect((await request(app).patch(`/api/trips/${first.body.id}/stops/${foreignStop}`).set(o).send({ note: "x" })).status).toBe(404);
  });

  it("renames a trip and sets/clears the start date", async () => {
    const created = await createTrip();
    const o = auth(owner.token);
    const renamed = await request(app).patch(`/api/trips/${created.body.id}`).set(o).send({ title: "Novo nome", startDate: "2027-03-01" });
    expect(renamed.body).toMatchObject({ title: "Novo nome", startDate: "2027-03-01" });
    const cleared = await request(app).patch(`/api/trips/${created.body.id}`).set(o).send({ startDate: null });
    expect(cleared.body.startDate).toBeNull();
    expect((await request(app).patch(`/api/trips/${created.body.id}`).set(o).send({})).status).toBe(400);
  });

  it("adds places in order, refuses duplicates in the same day, allows them on another day", async () => {
    const [a, b] = await somePlaceIds(2);
    const created = await createTrip();
    const o = auth(owner.token);
    const [day1, day2] = created.body.days;

    await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId: a, note: "  de manhã " });
    const second = await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId: b });
    expect(second.body.days[0].stops.map((s: { place: { id: number } }) => s.place.id)).toEqual([a, b]);
    expect(second.body.days[0].stops[0].note).toBe("de manhã");
    expect(second.body.days[0].stops[0].place).toMatchObject({ id: a, imageUrl: expect.any(String) });

    expect((await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId: a })).status).toBe(409);
    expect((await request(app).post(`/api/trips/${created.body.id}/days/${day2.id}/stops`).set(o).send({ placeId: a })).status).toBe(201);
    expect((await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId: 999999 })).status).toBe(404);
    expect((await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId: "x" })).status).toBe(400);
  });

  it("reorders stops (and rejects a list that is not the same set)", async () => {
    const [a, b, c] = await somePlaceIds(3);
    const created = await createTrip({ title: "Ordem", days: 1 });
    const o = auth(owner.token);
    const dayId = created.body.days[0].id;
    let detail = created.body;
    for (const placeId of [a, b, c]) {
      detail = (await request(app).post(`/api/trips/${created.body.id}/days/${dayId}/stops`).set(o).send({ placeId })).body;
    }
    const [sa, sb, sc] = detail.days[0].stops.map((s: { id: number }) => s.id);

    const reordered = await request(app).put(`/api/trips/${created.body.id}/days/${dayId}/stops/order`).set(o).send({ stopIds: [sc, sa, sb] });
    expect(reordered.status).toBe(200);
    expect(reordered.body.days[0].stops.map((s: { id: number }) => s.id)).toEqual([sc, sa, sb]);
    expect(reordered.body.days[0].stops.map((s: { position: number }) => s.position)).toEqual([1, 2, 3]);

    for (const stopIds of [[sa, sb], [sa, sb, sc, sc], [sa, sb, 999999], "x", undefined]) {
      expect((await request(app).put(`/api/trips/${created.body.id}/days/${dayId}/stops/order`).set(o).send({ stopIds })).status).toBe(400);
    }
  });

  it("moves a stop to another day (last position), compacting the old day", async () => {
    const [a, b, c] = await somePlaceIds(3);
    const created = await createTrip({ title: "Mover", days: 2 });
    const o = auth(owner.token);
    const [day1, day2] = created.body.days;
    let detail = created.body;
    for (const placeId of [a, b, c]) {
      detail = (await request(app).post(`/api/trips/${created.body.id}/days/${day1.id}/stops`).set(o).send({ placeId })).body;
    }
    await request(app).post(`/api/trips/${created.body.id}/days/${day2.id}/stops`).set(o).send({ placeId: c });
    const [sa, sb] = detail.days[0].stops.map((s: { id: number }) => s.id);

    const moved = await request(app).patch(`/api/trips/${created.body.id}/stops/${sa}`).set(o).send({ dayId: day2.id });
    expect(moved.status).toBe(200);
    expect(moved.body.days[0].stops.map((s: { position: number }) => s.position)).toEqual([1, 2]);
    expect(moved.body.days[1].stops.map((s: { place: { id: number } }) => s.place.id)).toEqual([c, a]);

    // c is already on day 2: moving day 1's c there would duplicate it
    const dupe = moved.body.days[0].stops.find((s: { place: { id: number } }) => s.place.id === c);
    expect((await request(app).patch(`/api/trips/${created.body.id}/stops/${dupe.id}`).set(o).send({ dayId: day2.id })).status).toBe(409);
    expect(sb).toBeDefined();
  });

  it("edits and clears a note, and removes a stop closing the gap", async () => {
    const [a, b] = await somePlaceIds(2);
    const created = await createTrip({ title: "Notas", days: 1 });
    const o = auth(owner.token);
    const dayId = created.body.days[0].id;
    await request(app).post(`/api/trips/${created.body.id}/days/${dayId}/stops`).set(o).send({ placeId: a });
    const detail = (await request(app).post(`/api/trips/${created.body.id}/days/${dayId}/stops`).set(o).send({ placeId: b })).body;
    const [first, second] = detail.days[0].stops;

    const noted = await request(app).patch(`/api/trips/${created.body.id}/stops/${first.id}`).set(o).send({ note: "Levar protetor" });
    expect(noted.body.days[0].stops[0].note).toBe("Levar protetor");
    const cleared = await request(app).patch(`/api/trips/${created.body.id}/stops/${first.id}`).set(o).send({ note: "" });
    expect(cleared.body.days[0].stops[0].note).toBeNull();
    expect((await request(app).patch(`/api/trips/${created.body.id}/stops/${first.id}`).set(o).send({ note: "x".repeat(501) })).status).toBe(400);

    const removed = await request(app).delete(`/api/trips/${created.body.id}/stops/${first.id}`).set(o);
    expect(removed.status).toBe(200);
    expect(removed.body.days[0].stops).toHaveLength(1);
    expect(removed.body.days[0].stops[0]).toMatchObject({ id: second.id, position: 1 });
  });

  it("adds a day (up to 14), removes one renumbering the rest, and keeps at least one", async () => {
    const created = await createTrip({ title: "Dias", days: 3 });
    const o = auth(owner.token);
    const [d1, d2, d3] = created.body.days;
    const [placeId] = await somePlaceIds(1);
    await request(app).post(`/api/trips/${created.body.id}/days/${d3.id}/stops`).set(o).send({ placeId });

    const removed = await request(app).delete(`/api/trips/${created.body.id}/days/${d2.id}`).set(o);
    expect(removed.status).toBe(200);
    expect(removed.body.days.map((d: { id: number; dayNumber: number }) => [d.id, d.dayNumber])).toEqual([[d1.id, 1], [d3.id, 2]]);
    expect(removed.body.days[1].stops).toHaveLength(1);

    const added = await request(app).post(`/api/trips/${created.body.id}/days`).set(o);
    expect(added.status).toBe(201);
    expect(added.body.days.map((d: { dayNumber: number }) => d.dayNumber)).toEqual([1, 2, 3]);

    const small = await createTrip({ title: "Um dia", days: 1 });
    expect((await request(app).delete(`/api/trips/${small.body.id}/days/${small.body.days[0].id}`).set(o)).status).toBe(400);

    const full = await createTrip({ title: "Cheio", days: 14 });
    const over = await request(app).post(`/api/trips/${full.body.id}/days`).set(o);
    expect(over.status).toBe(409);
    expect(over.body.limit).toBe("days");
  });

  it("deletes a trip with everything under it", async () => {
    const created = await createTrip({ title: "Apagar", days: 1 });
    const o = auth(owner.token);
    const [placeId] = await somePlaceIds(1);
    await request(app).post(`/api/trips/${created.body.id}/days/${created.body.days[0].id}/stops`).set(o).send({ placeId });
    expect((await request(app).delete(`/api/trips/${created.body.id}`).set(o)).status).toBe(204);
    expect((await request(app).get(`/api/trips/${created.body.id}`).set(o)).status).toBe(404);
    expect(await db("trip_days").where({ trip_id: created.body.id }).first()).toBeUndefined();
  });

  it("rejects non-numeric ids", async () => {
    expect((await request(app).get("/api/trips/abc").set(auth(owner.token))).status).toBe(400);
  });
});
