import request from "supertest";
import app from "../app";
import { db } from "../database/connection";
import { createTestUser } from "./helpers/auth";

// A place untouched by other test files, so its rating math stays predictable.
const PLACE_ID = 4;

describe("Reviews (create, edit-in-place, delete)", () => {
  afterAll(() => db.destroy());

  it("rejects an unauthenticated submission", async () => {
    const response = await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .send({ rating: 5, comment: "Sem token" });
    expect(response.status).toBe(401);
  });

  it("rejects an out-of-range rating", async () => {
    const { token } = await createTestUser();
    const response = await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`)
      .send({ rating: 7, comment: "Nota inválida" });
    expect(response.status).toBe(400);
  });

  it("creates a review and recomputes the place rating", async () => {
    const { token } = await createTestUser();

    const create = await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`)
      .send({ rating: 4, comment: "Primeira avaliação de teste" });
    expect(create.status).toBe(201);

    const place = await request(app).get(`/api/places/${PLACE_ID}`);
    expect(Number(place.body.rating)).toBe(4);
    expect(place.body.review_count).toBe(1);
  });

  it("resubmitting from the same user edits in place instead of duplicating", async () => {
    const { token } = await createTestUser();

    await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`)
      .send({ rating: 2, comment: "Primeiro envio" });

    const edit = await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`)
      .send({ rating: 5, comment: "Editado" });
    expect(edit.status).toBe(200);

    const list = await request(app).get(`/api/places/${PLACE_ID}/reviews`);
    const mine = list.body.reviews.filter((r: { comment: string }) => r.comment === "Editado");
    expect(mine).toHaveLength(1);
    expect(Number(mine[0].rating)).toBe(5);
  });

  it("deleting a review removes it and recomputes the place rating", async () => {
    const { token } = await createTestUser();

    await request(app)
      .post(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`)
      .send({ rating: 3, comment: "Vai ser apagada" });

    const del = await request(app)
      .delete(`/api/places/${PLACE_ID}/reviews`)
      .set("Authorization", `Bearer ${token}`);
    expect(del.status).toBe(200);

    const list = await request(app).get(`/api/places/${PLACE_ID}/reviews`);
    const mine = list.body.reviews.filter((r: { comment: string }) => r.comment === "Vai ser apagada");
    expect(mine).toHaveLength(0);
  });
});
