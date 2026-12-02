import request from "supertest";
import app from "../app";
import { db } from "../database/connection";
import { createTestUser } from "./helpers/auth";

const PLACE_ID = 3;

describe("POST /api/places/:id/like", () => {
  afterAll(() => db.destroy());

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).post(`/api/places/${PLACE_ID}/like`);
    expect(response.status).toBe(401);
  });

  it("toggles a like on and back off, keeping the counter consistent", async () => {
    const { token } = await createTestUser();

    const before = await request(app).get(`/api/places/${PLACE_ID}`);
    const initialLikes = before.body.likes;

    const liked = await request(app)
      .post(`/api/places/${PLACE_ID}/like`)
      .set("Authorization", `Bearer ${token}`);
    expect(liked.status).toBe(201);
    expect(liked.body.liked).toBe(true);
    expect(liked.body.likes).toBe(initialLikes + 1);

    const unliked = await request(app)
      .post(`/api/places/${PLACE_ID}/like`)
      .set("Authorization", `Bearer ${token}`);
    expect(unliked.status).toBe(200);
    expect(unliked.body.liked).toBe(false);
    expect(unliked.body.likes).toBe(initialLikes);
  });
});
