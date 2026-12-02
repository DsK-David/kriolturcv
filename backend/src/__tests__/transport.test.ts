import request from "supertest";
import app from "../app";
import { CacheService } from "../services/CacheService";
import { CircuitBreaker, CircuitBreakerOpenError } from "../modules/transport/CircuitBreaker";
import { GetRideQuoteUseCase } from "../modules/transport/GetRideQuoteUseCase";
import { NhaTerraError, NhaTerraProvider } from "../modules/transport/NhaTerraProvider";
import type { RideQuote, RideQuoteProvider } from "../modules/transport/transport.types";

const ORIGIN = { latitude: 14.9177, longitude: -23.5092 };
const DESTINATION = { latitude: 14.9168, longitude: -23.6063 };

const AVAILABLE: RideQuote = {
  available: true,
  price: 600,
  currency: "CVE",
  nightSurcharge: false,
  driversNearby: 2,
  pickupEtaMinutes: 4,
  generatedAt: "2026-12-01T12:00:00.000Z",
  expiresAt: "2026-12-01T12:01:00.000Z",
};

beforeEach(() => CacheService.invalidate("transport:"));

describe("GetRideQuoteUseCase", () => {
  it("is unavailable (not an error) when the integration is off", async () => {
    const result = await new GetRideQuoteUseCase(null).execute({ origin: ORIGIN, destination: DESTINATION });
    expect(result).toEqual({ available: false, reason: "UNAVAILABLE" });
  });

  it("rounds coordinates to ~110 m before they leave the server", async () => {
    const getQuote = jest.fn().mockResolvedValue(AVAILABLE);
    await new GetRideQuoteUseCase({ getQuote }).execute({ origin: ORIGIN, destination: DESTINATION });
    expect(getQuote).toHaveBeenCalledWith(
      { latitude: 14.918, longitude: -23.509 },
      { latitude: 14.917, longitude: -23.606 }
    );
  });

  it("caches per rounded pair, so a GPS jitter does not call the provider again", async () => {
    const getQuote = jest.fn().mockResolvedValue(AVAILABLE);
    const useCase = new GetRideQuoteUseCase({ getQuote });
    await useCase.execute({ origin: ORIGIN, destination: DESTINATION });
    await useCase.execute({ origin: { latitude: 14.91772, longitude: -23.50918 }, destination: DESTINATION });
    expect(getQuote).toHaveBeenCalledTimes(1);
  });

  it("turns provider failures into UNAVAILABLE and does not cache them", async () => {
    const getQuote = jest.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce(AVAILABLE);
    const useCase = new GetRideQuoteUseCase({ getQuote });
    expect(await useCase.execute({ origin: ORIGIN, destination: DESTINATION })).toEqual({
      available: false,
      reason: "UNAVAILABLE",
    });
    expect(await useCase.execute({ origin: ORIGIN, destination: DESTINATION })).toEqual(AVAILABLE);
  });

  it("caches 'no service here' too, since it is deterministic", async () => {
    const getQuote = jest.fn().mockResolvedValue({ available: false, reason: "INTER_ISLAND" } as RideQuote);
    const provider: RideQuoteProvider = { getQuote };
    const useCase = new GetRideQuoteUseCase(provider);
    await useCase.execute({ origin: ORIGIN, destination: DESTINATION });
    await useCase.execute({ origin: ORIGIN, destination: DESTINATION });
    expect(getQuote).toHaveBeenCalledTimes(1);
  });
});

describe("CircuitBreaker", () => {
  it("opens after the threshold, fails fast, then half-opens after the reset time", async () => {
    let now = 0;
    const breaker = new CircuitBreaker(2, 1000, () => now);
    const fail = jest.fn().mockRejectedValue(new Error("down"));

    await expect(breaker.run(fail)).rejects.toThrow("down");
    await expect(breaker.run(fail)).rejects.toThrow("down");
    await expect(breaker.run(fail)).rejects.toBeInstanceOf(CircuitBreakerOpenError);
    expect(fail).toHaveBeenCalledTimes(2);

    now += 1000;
    const ok = jest.fn().mockResolvedValue("ok");
    await expect(breaker.run(ok)).resolves.toBe("ok");
    await expect(breaker.run(ok)).resolves.toBe("ok");
  });

  it("a failed trial call re-opens it immediately", async () => {
    let now = 0;
    const breaker = new CircuitBreaker(2, 1000, () => now);
    const fail = jest.fn().mockRejectedValue(new Error("down"));
    await expect(breaker.run(fail)).rejects.toThrow();
    await expect(breaker.run(fail)).rejects.toThrow();
    now += 1000;
    await expect(breaker.run(fail)).rejects.toThrow("down");
    await expect(breaker.run(fail)).rejects.toBeInstanceOf(CircuitBreakerOpenError);
  });
});

describe("NhaTerraProvider", () => {
  const options = { apiUrl: "http://nt.local/api/v1/", partnerKey: "ntp_secret-key" };
  const okResponse = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body }) as Response;

  it("sends the partner key and coordinates, and maps the answer", async () => {
    const fetchImpl = jest.fn().mockResolvedValue(
      okResponse({ available: true, price: 650, currency: "CVE", nightSurcharge: true, driversNearby: 0, pickupEtaMinutes: null, generatedAt: "2026-12-01T12:00:00.000Z" })
    );
    const quote = await new NhaTerraProvider(options, new CircuitBreaker(), fetchImpl).getQuote(ORIGIN, DESTINATION);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("http://nt.local/api/v1/parceiros/estimativa");
    expect(init.headers["X-Partner-Key"]).toBe("ntp_secret-key");
    expect(JSON.parse(init.body)).toEqual({ origin: ORIGIN, destination: DESTINATION });
    expect(quote).toMatchObject({ available: true, price: 650, nightSurcharge: true, driversNearby: 0, pickupEtaMinutes: null });
    expect(quote.available && quote.expiresAt).toBe("2026-12-01T12:01:00.000Z");
  });

  it("maps 'no service' reasons", async () => {
    const run = (reason: string) =>
      new NhaTerraProvider(options, new CircuitBreaker(), jest.fn().mockResolvedValue(okResponse({ available: false, reason }))).getQuote(ORIGIN, DESTINATION);
    expect(await run("INTER_ISLAND")).toEqual({ available: false, reason: "INTER_ISLAND" });
    expect(await run("OUTSIDE_AREA")).toEqual({ available: false, reason: "OUTSIDE_AREA" });
  });

  it("errors never leak the key", async () => {
    const provider = new NhaTerraProvider(options, new CircuitBreaker(), jest.fn().mockResolvedValue(okResponse({ key: "ntp_secret-key" }, 401)));
    const error = await provider.getQuote(ORIGIN, DESTINATION).catch((e) => e);
    expect(error).toBeInstanceOf(NhaTerraError);
    expect(error.status).toBe(401);
    expect(error.message).not.toContain("ntp_");
  });

  it("rejects malformed answers and network failures", async () => {
    const malformed = new NhaTerraProvider(options, new CircuitBreaker(), jest.fn().mockResolvedValue(okResponse({ available: true, price: "x" })));
    await expect(malformed.getQuote(ORIGIN, DESTINATION)).rejects.toThrow("Resposta inesperada");
    const down = new NhaTerraProvider(options, new CircuitBreaker(), jest.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(down.getQuote(ORIGIN, DESTINATION)).rejects.toThrow("Falha de rede");
  });
});

describe("POST /api/transport/quote", () => {
  it("rejects malformed coordinates", async () => {
    for (const body of [{}, { origin: ORIGIN }, { origin: ORIGIN, destination: { latitude: "x", longitude: 1 } }, { origin: ORIGIN, destination: { latitude: 99, longitude: 1 } }]) {
      const response = await request(app).post("/api/transport/quote").send(body);
      expect(response.status).toBe(400);
    }
  });

  it("answers 200 even when the integration is not configured", async () => {
    const response = await request(app).post("/api/transport/quote").send({ origin: ORIGIN, destination: DESTINATION });
    expect(response.status).toBe(200);
    expect(typeof response.body.available).toBe("boolean");
    if (!response.body.available) {
      expect(["UNAVAILABLE", "OUTSIDE_AREA", "INTER_ISLAND"]).toContain(response.body.reason);
    }
  });
});
