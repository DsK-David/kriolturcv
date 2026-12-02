import { Request, Response } from "express";
import { ChainedDirectionsRepository } from "./DirectionsRepository";
import { GetRouteUseCase } from "./GetRouteUseCase";
import type { TransportProfile } from "./directions.types";

const repository = new ChainedDirectionsRepository();
const getRoute = new GetRouteUseCase(repository);

const VALID_PROFILES: TransportProfile[] = ["foot", "car", "bike"];

function parseCoordinate(lat: unknown, lng: unknown): { latitude: number; longitude: number } | null {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  return { latitude, longitude };
}

export class DirectionsController {
  /**
   * GET /directions?originLat&originLng&destLat&destLng&profile=foot|car|bike
   * Always 200 — an unreachable provider is a *result* (approximate route),
   * never an HTTP error. Only malformed input gets a 400.
   */
  static async getRoute(req: Request, res: Response): Promise<void> {
    const { originLat, originLng, destLat, destLng, profile } = req.query;

    if (typeof profile !== "string" || !VALID_PROFILES.includes(profile as TransportProfile)) {
      res.status(400).json({ error: "Perfil inválido", message: "profile deve ser foot, car ou bike" });
      return;
    }

    const origin = parseCoordinate(originLat, originLng);
    const destination = parseCoordinate(destLat, destLng);
    if (!origin || !destination) {
      res.status(400).json({ error: "Coordenadas inválidas" });
      return;
    }

    try {
      const route = await getRoute.execute({ profile: profile as TransportProfile, origin, destination });
      res.status(200).json(route);
    } catch (error) {
      // Should be unreachable — ChainedDirectionsRepository never throws —
      // but a real 500 here beats crashing the process if it ever does.
      console.error("Erro inesperado ao buscar rota:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao calcular rota" });
    }
  }
}
