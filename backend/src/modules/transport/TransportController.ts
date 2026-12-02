import { Request, Response } from "express";
import { config } from "../../config";
import { GetRideQuoteUseCase } from "./GetRideQuoteUseCase";
import { NhaTerraProvider } from "./NhaTerraProvider";
import type { Coordinate } from "./transport.types";

// Off unless both the URL and the partner key are set (and not explicitly disabled).
const provider = config.nhaTerra.enabled
  ? new NhaTerraProvider({ apiUrl: config.nhaTerra.apiUrl, partnerKey: config.nhaTerra.partnerKey })
  : null;
const getRideQuote = new GetRideQuoteUseCase(provider);

function parseCoordinate(value: unknown): Coordinate | null {
  if (typeof value !== "object" || value === null) return null;
  const { latitude, longitude } = value as Record<string, unknown>;
  if (typeof latitude !== "number" || typeof longitude !== "number") return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

export class TransportController {
  /**
   * POST /transport/quote  { origin: {latitude, longitude}, destination: {latitude, longitude} }
   * Always 200 for well-formed input: "no ride here" and "Nha Terra is down"
   * are results (available: false), not HTTP errors.
   */
  static async quote(req: Request, res: Response): Promise<void> {
    const origin = parseCoordinate(req.body?.origin);
    const destination = parseCoordinate(req.body?.destination);
    if (!origin || !destination) {
      res.status(400).json({ error: "Coordenadas inválidas" });
      return;
    }

    try {
      res.status(200).json(await getRideQuote.execute({ origin, destination }));
    } catch (error) {
      console.error("Erro inesperado ao cotar viagem:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao cotar viagem" });
    }
  }
}
