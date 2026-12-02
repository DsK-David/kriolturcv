import { config } from "../../config";
import { normalizeOrsManeuver } from "./maneuver";
import type { Coordinate, RouteResult, RouteStep, TransportProfile } from "./directions.types";

const REQUEST_TIMEOUT_MS = 5000;

const ORS_PROFILE: Record<TransportProfile, string> = {
  foot: "foot-walking",
  car: "driving-car",
  bike: "cycling-regular",
};

export class MissingApiKeyError extends Error {}

/** First link in the provider chain — see GetRouteUseCase. Requires a free ORS_API_KEY (see .env.example). */
export class OpenRouteServiceProvider {
  async fetchRoute(profile: TransportProfile, origin: Coordinate, destination: Coordinate): Promise<RouteResult> {
    if (!config.directions.orsApiKey) {
      throw new MissingApiKeyError();
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const url = new URL(`https://api.openrouteservice.org/v2/directions/${ORS_PROFILE[profile]}`);
      url.searchParams.set("start", `${origin.longitude},${origin.latitude}`);
      url.searchParams.set("end", `${destination.longitude},${destination.latitude}`);

      const response = await fetch(url, {
        headers: { Authorization: config.directions.orsApiKey },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`OpenRouteService respondeu ${response.status}`);
      }

      const data = (await response.json()) as {
        features: Array<{
          geometry: { coordinates: [number, number][] };
          properties: {
            summary: { distance: number; duration: number };
            segments?: Array<{
              steps: Array<{ type: number; name?: string; distance: number; duration: number }>;
            }>;
          };
        }>;
      };

      const feature = data.features?.[0];
      if (!feature) {
        throw new Error("OpenRouteService não retornou nenhuma rota");
      }

      return {
        coordinates: feature.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })),
        distanceMeters: feature.properties.summary.distance,
        durationSeconds: feature.properties.summary.duration,
        approximate: false,
        steps: this.tryExtractSteps(feature.properties.segments),
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Best-effort: the numeric maneuver mapping (see maneuver.ts) is from
   * ORS's public docs, not a live call we've made (no ORS_API_KEY configured
   * yet to test against). If the response shape doesn't match what's
   * expected, this returns undefined instead of throwing — the route itself
   * (coordinates/distance/duration) must never be lost over a turn-by-turn
   * parsing mismatch.
   */
  private tryExtractSteps(
    segments: Array<{ steps: Array<{ type: number; name?: string; distance: number; duration: number }> }> | undefined
  ): RouteStep[] | undefined {
    try {
      const steps = segments?.flatMap((segment) => segment.steps);
      if (!steps || steps.length === 0) return undefined;

      return steps.map((step) => ({
        maneuver: normalizeOrsManeuver(step.type),
        streetName: step.name || "",
        distanceMeters: step.distance,
        durationSeconds: step.duration,
      }));
    } catch {
      return undefined;
    }
  }
}
