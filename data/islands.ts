export type Island = {
  /** Matches the backend's `islands.name` / `tourist_places.island` exactly. */
  id: string;
  mainTown: string;
  /** Approximate island center, used only to guess the closest island from GPS. */
  latitude: number;
  longitude: number;
  featured: boolean;
};

export const ISLANDS: Island[] = [
  { id: 'Fogo', mainTown: 'Chã das Caldeiras', latitude: 14.95, longitude: -24.35, featured: true },
  { id: 'Santo Antão', mainTown: 'Ribeira Grande', latitude: 17.05, longitude: -25.1, featured: true },
  { id: 'Sal', mainTown: 'Santa Maria', latitude: 16.75, longitude: -22.93, featured: true },
  { id: 'São Vicente', mainTown: 'Mindelo', latitude: 16.85, longitude: -24.98, featured: true },
  { id: 'Santiago', mainTown: 'Praia · Tarrafal', latitude: 15.11, longitude: -23.61, featured: true },
  { id: 'Boa Vista', mainTown: 'Sal Rei', latitude: 16.05, longitude: -22.83, featured: true },
  { id: 'Maio', mainTown: 'Vila do Maio', latitude: 15.23, longitude: -23.22, featured: false },
  { id: 'Brava', mainTown: 'Nova Sintra', latitude: 14.85, longitude: -24.72, featured: false },
  { id: 'São Nicolau', mainTown: 'Ribeira Brava', latitude: 16.6, longitude: -24.28, featured: false },
];

export const FEATURED_ISLANDS = ISLANDS.filter((island) => island.featured);

// ~1.5° of lat/lon at this latitude is roughly 160km — comfortably covers
// being anywhere in the archipelago (plus some slack for island-hopping by
// boat), but firmly excludes "nearest island" false positives when the
// device is nowhere near Cape Verde at all (e.g. the iOS Simulator's default
// fake location is Cupertino, CA — which is technically a hair closer to
// Santo Antão than Santiago in raw degree-distance, despite being on a
// different continent).
const MAX_PLAUSIBLE_DISTANCE_DEGREES = 1.5;

/** Great-circle-ish nearest-island guess — good enough at island scale, no need for real haversine precision. */
export function findNearestIsland(latitude: number, longitude: number): Island | null {
  let nearest: Island | null = null;
  let nearestDistance = Infinity;

  for (const island of ISLANDS) {
    const distance = Math.hypot(island.latitude - latitude, island.longitude - longitude);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = island;
    }
  }

  return nearestDistance <= MAX_PLAUSIBLE_DISTANCE_DEGREES ? nearest : null;
}
