import { normalizeOsrmManeuver } from "./maneuver";
import type { Coordinate, RouteResult, RouteStep, TransportProfile } from "./directions.types";

const REQUEST_TIMEOUT_MS = 5000;

const OSRM_PROFILE: Record<TransportProfile, string> = {
  foot: "foot",
  car: "driving",
  bike: "bike",
};

interface OsrmStep {
  maneuver: { type: string; modifier?: string };
  name: string;
  distance: number;
  duration: number;
}

/**
 * Second link in the provider chain — the public OSRM demo server, no API
 * key needed. Only reached when OpenRouteService is missing/failing, so its
 * lighter production guarantees are an acceptable trade for "one more try
 * before giving up" rather than the sole source of truth.
 */
export class OsrmProvider {
  async fetchRoute(profile: TransportProfile, origin: Coordinate, destination: Coordinate): Promise<RouteResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const coords = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;
      const url = `https://router.project-osrm.org/route/v1/${OSRM_PROFILE[profile]}/${coords}?overview=full&geometries=geojson&steps=true`;

      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`OSRM respondeu ${response.status}`);
      }

      const data = (await response.json()) as {
        code: string;
        routes: Array<{
          geometry: { coordinates: [number, number][] };
          distance: number;
          duration: number;
          legs: Array<{ steps: OsrmStep[] }>;
        }>;
      };

      const route = data.routes?.[0];
      if (data.code !== "Ok" || !route) {
        throw new Error("OSRM não retornou nenhuma rota");
      }

      const steps: RouteStep[] | undefined = route.legs?.[0]?.steps?.map((step) => ({
        maneuver: normalizeOsrmManeuver(step.maneuver.type, step.maneuver.modifier),
        streetName: step.name || "",
        distanceMeters: step.distance,
        durationSeconds: step.duration,
      }));

      return {
        coordinates: route.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })),
        distanceMeters: route.distance,
        durationSeconds: route.duration,
        approximate: false,
        steps,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
