import { OpenRouteServiceProvider } from "./OpenRouteServiceProvider";
import { OsrmProvider } from "./OsrmProvider";
import { buildStraightLineRoute } from "./straightLineRoute";
import type { Coordinate, RouteResult, TransportProfile } from "./directions.types";
import { withRetry } from "./withRetry";

export interface DirectionsRepository {
  /** Never rejects — falls all the way to a straight-line RouteResult (`approximate: true`) rather than throw. See the plan's "zero falhas" section. */
  getRoute(profile: TransportProfile, origin: Coordinate, destination: Coordinate): Promise<RouteResult>;
}

/**
 * Tries OpenRouteService, then the keyless OSRM demo, each with one retry —
 * only if both are down does this fall back to a straight line. One provider
 * failing is normal internet weather; two failing in the same few seconds is
 * rare, which is what makes "zero falhas" a realistic promise here instead
 * of wishful thinking.
 */
export class ChainedDirectionsRepository implements DirectionsRepository {
  constructor(
    private readonly openRouteService = new OpenRouteServiceProvider(),
    private readonly osrm = new OsrmProvider()
  ) {}

  async getRoute(profile: TransportProfile, origin: Coordinate, destination: Coordinate): Promise<RouteResult> {
    try {
      return await withRetry(() => this.openRouteService.fetchRoute(profile, origin, destination));
    } catch (orsError) {
      console.warn("[directions] OpenRouteService indisponível, tentando OSRM:", orsError);
    }

    try {
      return await withRetry(() => this.osrm.fetchRoute(profile, origin, destination));
    } catch (osrmError) {
      console.warn("[directions] OSRM também indisponível, usando linha reta:", osrmError);
    }

    return buildStraightLineRoute(profile, origin, destination);
  }
}
