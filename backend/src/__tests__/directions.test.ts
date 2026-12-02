import request from "supertest";
import app from "../app";

// Real coordinates in Cape Verde (Praia, Santiago) — close enough together
// that every provider in the chain (including the OSRM public demo) resolves
// them quickly.
const ORIGIN = { lat: 14.9177, lng: -23.5092 };
const DESTINATION = { lat: 14.9167, lng: -23.5083 };

describe("GET /api/directions", () => {
  it.each(["foot", "car", "bike"] as const)("returns a route for profile=%s", async (profile) => {
    const response = await request(app).get("/api/directions").query({
      originLat: ORIGIN.lat,
      originLng: ORIGIN.lng,
      destLat: DESTINATION.lat,
      destLng: DESTINATION.lng,
      profile,
    });

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.coordinates)).toBe(true);
    expect(response.body.coordinates.length).toBeGreaterThan(0);
    expect(typeof response.body.distanceMeters).toBe("number");
    expect(typeof response.body.durationSeconds).toBe("number");
    expect(typeof response.body.approximate).toBe("boolean");

    // Turn-by-turn — only guaranteed when a real provider (not the
    // straight-line fallback) answered. With no ORS_API_KEY configured yet,
    // this is exercising the OSRM path specifically.
    if (!response.body.approximate) {
      expect(Array.isArray(response.body.steps)).toBe(true);
      expect(response.body.steps.length).toBeGreaterThan(0);
      const [firstStep] = response.body.steps;
      expect(typeof firstStep.maneuver).toBe("string");
      expect(typeof firstStep.distanceMeters).toBe("number");
      expect(typeof firstStep.durationSeconds).toBe("number");
    }
  }, 15000);

  it("rejects an invalid profile", async () => {
    const response = await request(app).get("/api/directions").query({
      originLat: ORIGIN.lat,
      originLng: ORIGIN.lng,
      destLat: DESTINATION.lat,
      destLng: DESTINATION.lng,
      profile: "teleport",
    });
    expect(response.status).toBe(400);
  });

  it("rejects malformed coordinates", async () => {
    const response = await request(app).get("/api/directions").query({
      originLat: "not-a-number",
      originLng: ORIGIN.lng,
      destLat: DESTINATION.lat,
      destLng: DESTINATION.lng,
      profile: "foot",
    });
    expect(response.status).toBe(400);
  });
});
