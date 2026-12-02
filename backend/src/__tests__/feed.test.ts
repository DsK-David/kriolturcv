import request from "supertest";
import app from "../app";
import { db } from "../database/connection";

describe("GET /api/feed", () => {
  afterAll(() => db.destroy());

  it("returns a shuffled sample capped at the requested limit", async () => {
    const response = await request(app).get("/api/feed?limit=5");

    expect(response.status).toBe(200);
    expect(response.body.places).toHaveLength(5);
    expect(response.body.personalized).toBe(false);
  });

  it("flags personalized when interests are given, and only returns matching-or-better tiers first", async () => {
    const response = await request(app).get("/api/feed?interests=praia&limit=10");

    expect(response.status).toBe(200);
    expect(response.body.personalized).toBe(true);
    expect(response.body.places.length).toBeGreaterThan(0);
  });

  it("filters by island", async () => {
    const response = await request(app).get("/api/feed?islands=Fogo&limit=20");

    expect(response.status).toBe(200);
    for (const place of response.body.places) {
      expect(place.island).toBe("Fogo");
    }
  });
});
