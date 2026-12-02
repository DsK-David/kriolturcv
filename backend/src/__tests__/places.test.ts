import request from "supertest";
import app from "../app";
import { db } from "../database/connection";

describe("GET /api/places", () => {
  afterAll(() => db.destroy());

  it("returns the seeded places", async () => {
    const response = await request(app).get("/api/places");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.places)).toBe(true);
    expect(response.body.places.length).toBeGreaterThan(0);
  });

  it("returns a single place by id with its core fields", async () => {
    const response = await request(app).get("/api/places/1");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: 1 });
    expect(response.body).toHaveProperty("rating");
    expect(response.body).toHaveProperty("name");
  });

  it("404s for a place that doesn't exist", async () => {
    const response = await request(app).get("/api/places/999999");

    expect(response.status).toBe(404);
  });
});
