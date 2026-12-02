import type { PlacesRepository } from "../places/PlacesRepository";
import type { TouristPlace } from "../places/places.types";

const MAX_PAGE_LIMIT = 100;
const DEFAULT_LIMIT = 8;

// IMDb-style confidence weighting: how many reviews it takes before a
// place's own rating dominates the global average. Without this, a single
// fresh 5-star review would outrank a place with 40 reviews averaging 4.7.
const RATING_CONFIDENCE_K = 5;

function parseTags(raw: TouristPlace["interest_tags"]): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Fisher-Yates, in place — uniform shuffle, unlike `.sort(() => Math.random() - 0.5)`. */
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Groups the pool by interest-tag overlap score, shuffles within each score
 * tier, then concatenates highest-scoring tier first. With no interests to
 * score against, every place lands in the same tier, so this degrades to a
 * plain shuffle of the (rating-ranked) pool.
 *
 * This is what makes the feed feel personalized *and* alive: places that
 * match the user's picks surface near the top, but which ones and in what
 * order changes on every call — not the same fixed list forever.
 */
function scoreAndShuffle(pool: TouristPlace[], interestList: string[]): TouristPlace[] {
  if (interestList.length === 0) {
    return shuffle([...pool]);
  }

  const tiers = new Map<number, TouristPlace[]>();
  for (const place of pool) {
    const score = parseTags(place.interest_tags).filter((tag) => interestList.includes(tag)).length;
    const tier = tiers.get(score);
    if (tier) {
      tier.push(place);
    } else {
      tiers.set(score, [place]);
    }
  }

  return Array.from(tiers.keys())
    .sort((a, b) => b - a)
    .flatMap((score) => shuffle(tiers.get(score)!));
}

export interface GetFeedResult {
  places: TouristPlace[];
  personalized: boolean;
}

/**
 * `islands` is a hard SQL filter (`whereIn`); `interests` is a soft
 * personalization signal that only re-orders the pool — see `scoreAndShuffle`.
 */
export class GetFeedUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(input: { islands: string[]; interests: string[]; limit?: number }): Promise<GetFeedResult> {
    const limit = Math.min(Number(input.limit) || DEFAULT_LIMIT, MAX_PAGE_LIMIT);

    // Which places make the top-`MAX_PAGE_LIMIT` cut (matters once the
    // catalog outgrows that cap) is decided by confidence-weighted rating,
    // not raw rating — see RATING_CONFIDENCE_K above.
    const globalAvg = await this.repository.getGlobalAverageRating();
    const pool = await this.repository.findFeedPool({
      islands: input.islands,
      limit: MAX_PAGE_LIMIT,
      globalAvg,
      confidenceK: RATING_CONFIDENCE_K,
    });

    const places = scoreAndShuffle(pool, input.interests).slice(0, limit);

    return { places, personalized: input.islands.length > 0 || input.interests.length > 0 };
  }
}
