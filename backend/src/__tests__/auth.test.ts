import request from "supertest";
import app from "../app";
import { db } from "../database/connection";
import { createTestUser } from "./helpers/auth";

describe("Login, refresh and logout", () => {
  afterAll(() => db.destroy());

  it("logs in with the right credentials", async () => {
    const { email } = await createTestUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "TestPass123" });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeTruthy();
    expect(response.body.refreshToken).toBeTruthy();
    expect(response.body.user.email).toBe(email);
  });

  it("rejects the wrong password", async () => {
    const { email } = await createTestUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "WrongPassword999" });

    expect(response.status).toBe(401);
  });

  it("rejects a non-existent email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "does-not-exist@example.com", password: "TestPass123" });

    expect(response.status).toBe(401);
  });

  it("refreshes the access token and rotates the refresh token", async () => {
    const { email } = await createTestUser();
    const login = await request(app).post("/api/auth/login").send({ email, password: "TestPass123" });

    const refreshed = await request(app)
      .post("/api/auth/refresh-token")
      .send({ refreshToken: login.body.refreshToken });

    expect(refreshed.status).toBe(200);
    expect(refreshed.body.accessToken).toBeTruthy();
    expect(refreshed.body.refreshToken).toBeTruthy();
    expect(refreshed.body.refreshToken).not.toBe(login.body.refreshToken);
  });

  it("detects refresh-token reuse and revokes it", async () => {
    const { email } = await createTestUser();
    const login = await request(app).post("/api/auth/login").send({ email, password: "TestPass123" });

    // First use rotates it — a second use of the same (now-used) token is reuse.
    await request(app).post("/api/auth/refresh-token").send({ refreshToken: login.body.refreshToken });
    const reused = await request(app)
      .post("/api/auth/refresh-token")
      .send({ refreshToken: login.body.refreshToken });

    expect(reused.status).toBe(401);
  });

  it("logout revokes the refresh token so it can no longer be used", async () => {
    const { email, token } = await createTestUser();
    const login = await request(app).post("/api/auth/login").send({ email, password: "TestPass123" });

    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`)
      .send({ refreshToken: login.body.refreshToken });
    expect(logout.status).toBe(200);

    const afterLogout = await request(app)
      .post("/api/auth/refresh-token")
      .send({ refreshToken: login.body.refreshToken });
    expect(afterLogout.status).toBe(401);
  });
});
