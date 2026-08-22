import { Request, Response } from "express";
import { db } from "../database/connection";

const MAX_PAGE_LIMIT = 100;

interface TouristPlaceRow {
  id: number;
  island: string;
  interest_tags: string | string[] | null;
  rating: number;
  [key: string]: unknown;
}

function parseTags(raw: TouristPlaceRow["interest_tags"]): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * GET /feed?islands=Fogo,Sal&interests=trails,diving
 *
 * - `islands` omitted or "explore": no island filter (whole of Cape Verde).
 * - `interests` omitted or empty: no interest scoring.
 * - Neither provided (fully skipped onboarding): shuffled, not weighted by
 *   anything — a generic feed, the same kind of random for everyone, not a
 *   per-person pattern.
 */
export class FeedController {
  static async getFeed(req: Request, res: Response): Promise<void> {
    try {
      const { islands, interests, limit = 30 } = req.query;

      const islandList = typeof islands === "string" && islands !== "explore"
        ? islands.split(",").map((value) => value.trim()).filter(Boolean)
        : [];
      const interestList = typeof interests === "string"
        ? interests.split(",").map((value) => value.trim()).filter(Boolean)
        : [];

      const parsedLimit = Math.min(Number(limit) || 30, MAX_PAGE_LIMIT);
      const isFullySkipped = islandList.length === 0 && interestList.length === 0;

      let query = db<TouristPlaceRow>("tourist_places");
      if (islandList.length > 0) {
        query = query.whereIn("island", islandList);
      }

      if (isFullySkipped) {
        const places = await query
          .select("*")
          .orderByRaw("RAND()")
          .limit(parsedLimit);
        res.status(200).json({ places, personalized: false });
        return;
      }

      if (interestList.length === 0) {
        const places = await query
          .select("*")
          .orderBy("rating", "desc")
          .limit(parsedLimit);
        res.status(200).json({ places, personalized: islandList.length > 0 });
        return;
      }

      // Interests provided: pull a wider pool, score by tag overlap in app
      // code (interest_tags is JSON — filtering that in SQL varies too much
      // across MySQL versions to rely on), then trim to the requested limit.
      const pool = await query
        .select("*")
        .orderBy("rating", "desc")
        .limit(MAX_PAGE_LIMIT);

      const scored = pool
        .map((place) => {
          const tags = parseTags(place.interest_tags);
          const score = tags.filter((tag) => interestList.includes(tag)).length;
          return { place, score };
        })
        .sort((a, b) => b.score - a.score || Number(b.place.rating) - Number(a.place.rating))
        .slice(0, parsedLimit)
        .map(({ place }) => place);

      res.status(200).json({ places: scored, personalized: true });
    } catch (error) {
      console.error("Erro ao montar feed:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao montar o feed",
      });
    }
  }
}
