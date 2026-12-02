import { Request, Response } from "express";
import { KnexPlacesRepository } from "../places/PlacesRepository";
import { GetFeedUseCase } from "./GetFeedUseCase";

const repository = new KnexPlacesRepository();
const getFeed = new GetFeedUseCase(repository);

/**
 * GET /feed?islands=Fogo,Sal&interests=trails,diving&limit=8
 *
 * - `islands` omitted or "explore": no island filter (whole of Cape Verde).
 * - `interests` omitted or empty: no interest scoring, just a fresh shuffle.
 * - `limit` defaults to 8 — this is a curated taste sample for the Discover
 *   screen, not the full catalog (that's what search/island browsing are for).
 */
export class FeedController {
  static async getFeed(req: Request, res: Response): Promise<void> {
    try {
      const { islands, interests, limit } = req.query;

      const islandList = typeof islands === "string" && islands !== "explore"
        ? islands.split(",").map((value) => value.trim()).filter(Boolean)
        : [];
      const interestList = typeof interests === "string"
        ? interests.split(",").map((value) => value.trim()).filter(Boolean)
        : [];

      const result = await getFeed.execute({
        islands: islandList,
        interests: interestList,
        limit: limit ? Number(limit) : undefined,
      });

      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao montar feed:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao montar o feed" });
    }
  }
}
