import request from "supertest";
import app from "../../app";

let counter = 0;

/** Registers a fresh test user through the real HTTP flow and returns its access token + id. */
export async function createTestUser(): Promise<{ token: string; userId: number; email: string }> {
  counter += 1;
  const email = `jest-user-${Date.now()}-${counter}@example.com`;

  const response = await request(app).post("/api/auth/register").send({
    email,
    password: "TestPass123",
    name: "Jest Test User",
    country: "CV",
  });

  if (response.status !== 201) {
    throw new Error(`Falha ao criar usuário de teste: ${response.status} ${JSON.stringify(response.body)}`);
  }

  return { token: response.body.accessToken, userId: response.body.user.id, email };
}
