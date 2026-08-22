import { Request, Response } from "express";
import { db } from "../database/connection";
import { CacheService } from "../services/CacheService";

const CACHE_KEY = "public-stats-summary";
const CACHE_TTL_MS = 60_000;

// Só agregados não sensíveis (contagens) — pensado pra alimentar o painel
// decorativo da tela de login, que roda sem sessão de admin.
export class PublicStatsController {
  static async getSummary(_req: Request, res: Response): Promise<void> {
    try {
      const cached = CacheService.get(CACHE_KEY);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const [users, guides, verifiedGuides, places, islands] = await Promise.all([
        db("users").count("* as count").first(),
        db("guides").count("* as count").first(),
        db("guides").where({ verified: true }).count("* as count").first(),
        db("tourist_places").count("* as count").first(),
        db("tourist_places").countDistinct("island as count").first(),
      ]);

      const result = {
        totalUsers: Number(users?.count || 0),
        totalGuides: Number(guides?.count || 0),
        verifiedGuides: Number(verifiedGuides?.count || 0),
        totalPlaces: Number(places?.count || 0),
        islandsCovered: Number(islands?.count || 0),
      };

      CacheService.set(CACHE_KEY, result, CACHE_TTL_MS);
      res.status(200).json({ data: result, meta: { generatedAt: new Date().toISOString() } });
    } catch (error) {
      console.error("Erro ao gerar resumo público:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar resumo",
      });
    }
  }
}
