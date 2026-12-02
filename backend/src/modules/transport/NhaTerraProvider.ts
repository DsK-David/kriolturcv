import { CircuitBreaker } from "./CircuitBreaker";
import type { Coordinate, RideQuote, RideQuoteProvider } from "./transport.types";

const REQUEST_TIMEOUT_MS = 3000;
const QUOTE_VALIDITY_MS = 60_000;

export class NhaTerraError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

interface NhaTerraQuoteResponse {
  available: boolean;
  reason?: string;
  price?: number;
  currency?: string;
  nightSurcharge?: boolean;
  driversNearby?: number;
  pickupEtaMinutes?: number | null;
  generatedAt?: string;
}

/**
 * Asks the Nha Terra partner API for a trip price (POST /parceiros/estimativa).
 * Server-to-server only: the partner key never reaches the app bundle.
 * One breaker per provider instance so a dead Nha Terra costs ~nothing.
 */
export class NhaTerraProvider implements RideQuoteProvider {
  constructor(
    private readonly options: { apiUrl: string; partnerKey: string },
    private readonly breaker = new CircuitBreaker(),
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args)
  ) {}

  getQuote(origin: Coordinate, destination: Coordinate): Promise<RideQuote> {
    return this.breaker.run(() => this.request(origin, destination));
  }

  private async request(origin: Coordinate, destination: Coordinate): Promise<RideQuote> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await this.fetchImpl(`${this.options.apiUrl.replace(/\/$/, "")}/parceiros/estimativa`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Partner-Key": this.options.partnerKey },
        body: JSON.stringify({ origin, destination }),
        signal: controller.signal,
      });

      if (!response.ok) {
        // Never include the body or headers in the error: they may echo the key.
        throw new NhaTerraError(`Nha Terra respondeu ${response.status}`, response.status);
      }

      return this.toQuote((await response.json()) as NhaTerraQuoteResponse);
    } catch (error) {
      if (error instanceof NhaTerraError) throw error;
      throw new NhaTerraError(error instanceof Error && error.name === "AbortError" ? "Nha Terra demorou demais" : "Falha de rede com o Nha Terra");
    } finally {
      clearTimeout(timeout);
    }
  }

  private toQuote(data: NhaTerraQuoteResponse): RideQuote {
    if (data.available === false) {
      const reason = data.reason === "INTER_ISLAND" ? "INTER_ISLAND" : "OUTSIDE_AREA";
      return { available: false, reason };
    }

    if (typeof data.price !== "number" || typeof data.currency !== "string" || typeof data.driversNearby !== "number") {
      throw new NhaTerraError("Resposta inesperada do Nha Terra");
    }

    const generatedAt = data.generatedAt ? new Date(data.generatedAt) : new Date();
    return {
      available: true,
      price: data.price,
      currency: data.currency,
      nightSurcharge: data.nightSurcharge === true,
      driversNearby: data.driversNearby,
      pickupEtaMinutes: typeof data.pickupEtaMinutes === "number" ? data.pickupEtaMinutes : null,
      generatedAt: generatedAt.toISOString(),
      expiresAt: new Date(generatedAt.getTime() + QUOTE_VALIDITY_MS).toISOString(),
    };
  }
}
