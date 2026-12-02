import type { ManeuverKind } from "./directions.types";

/**
 * OSRM's own maneuver vocabulary (`type` + `modifier`) — confirmed live
 * against the real API (see backend/src/__tests__/directions.test.ts),
 * not guessed from documentation.
 */
export function normalizeOsrmManeuver(type: string, modifier?: string): ManeuverKind {
  if (type === "depart") return "depart";
  if (type === "arrive") return "arrive";
  if (type === "roundabout" || type === "rotary") {
    return modifier?.includes("left") ? "roundabout-left" : "roundabout-right";
  }

  switch (modifier) {
    case "left":
      return "turn-left";
    case "right":
      return "turn-right";
    case "slight left":
      return "turn-slight-left";
    case "slight right":
      return "turn-slight-right";
    case "sharp left":
      return "turn-sharp-left";
    case "sharp right":
      return "turn-sharp-right";
    case "uturn":
      return "uturn";
    default:
      return "continue";
  }
}

// OpenRouteService's documented numeric maneuver codes (API reference, not
// re-derived from a live call — we have no ORS_API_KEY configured to test
// against yet, see .env.example). Callers must treat this as best-effort:
// wrap usage so a wrong mapping only means "no turn-by-turn for this
// response", never a broken route.
const ORS_TYPE_MAP: Record<number, ManeuverKind> = {
  0: "turn-left",
  1: "turn-right",
  2: "turn-sharp-left",
  3: "turn-sharp-right",
  4: "turn-slight-left",
  5: "turn-slight-right",
  6: "continue",
  7: "roundabout-right",
  8: "roundabout-right",
  9: "uturn",
  10: "arrive",
  11: "depart",
  12: "turn-slight-left",
  13: "turn-slight-right",
};

export function normalizeOrsManeuver(type: number): ManeuverKind {
  return ORS_TYPE_MAP[type] ?? "continue";
}
