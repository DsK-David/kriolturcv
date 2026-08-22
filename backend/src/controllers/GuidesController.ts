import { Request, Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

const MAX_PAGE_LIMIT = 100;

export class GuidesController {
  static async getAllGuides(req: Request, res: Response): Promise<void> {
    try {
      const {
        island,
        availability,
        verified,
        search,
        specialty,
        language,
        minRating,
        sortBy,
        limit = 50,
        offset = 0,
      } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("guides").select("*");

      if (island) {
        query = query.where("island", island as string);
      }

      if (availability) {
        query = query.where("availability", availability as string);
      }

      if (verified !== undefined) {
        query = query.where("verified", verified === "true");
      }

      if (search) {
        query = query.where((builder) => {
          builder
            .where("name", "like", `%${search}%`)
            .orWhere("island", "like", `%${search}%`)
            .orWhere("specialties", "like", `%${search}%`)
            .orWhere("languages", "like", `%${search}%`);
        });
      }

      if (specialty) {
        query = query.where("specialties", "like", `%${specialty}%`);
      }

      if (language) {
        query = query.where("languages", "like", `%${language}%`);
      }

      if (minRating) {
        query = query.where("rating", ">=", Number(minRating));
      }

      const total = await query.clone().clearSelect().clearOrder().count("* as count").first();

      // Ordenação
      switch (sortBy as string) {
        case "name":
          query = query.orderBy("name", "asc");
          break;
        case "price":
          query = query.orderBy("hourly_rate", "asc");
          break;
        case "reviews":
          query = query.orderBy("review_count", "desc");
          break;
        case "likes":
          query = query.orderBy("likes", "desc");
          break;
        case "rating":
        default:
          query = query.orderBy("rating", "desc");
          break;
      }

      const guides = await query
        .limit(parsedLimit)
        .offset(parsedOffset);

      // Parse JSON fields
      const guidesWithParsedData = guides.map((guide) => ({
        ...guide,
        specialties: typeof guide.specialties === "string"
          ? JSON.parse(guide.specialties)
          : guide.specialties,
        languages: typeof guide.languages === "string"
          ? JSON.parse(guide.languages)
          : guide.languages,
        verified: Boolean(guide.verified),
      }));

      res.status(200).json({
        guides: guidesWithParsedData,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar guias:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar guias",
      });
    }
  }

  static async getGuideById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const guide = await db("guides").where({ id }).first();

      if (!guide) {
        res.status(404).json({
          error: "Guia não encontrado",
        });
        return;
      }

      res.status(200).json({
        ...guide,
        specialties: typeof guide.specialties === "string"
          ? JSON.parse(guide.specialties)
          : guide.specialties,
        languages: typeof guide.languages === "string"
          ? JSON.parse(guide.languages)
          : guide.languages,
        verified: Boolean(guide.verified),
      });
    } catch (error) {
      console.error("Erro ao buscar guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar guia",
      });
    }
  }

  /**
   * Toggle like em um guia (adiciona ou remove)
   */
  static async toggleLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Autenticação necessária para curtir guias",
        });
        return;
      }

      const guide = await db("guides").where({ id }).first();
      if (!guide) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      const existingLike = await db("guide_likes")
        .where({ user_id: userId, guide_id: id })
        .first();

      if (existingLike) {
        const deletedCount = await db("guide_likes")
          .where({ user_id: userId, guide_id: id })
          .del();

        if (deletedCount > 0) {
          await db("guides").where({ id }).decrement("likes", 1);
        }

        const updated = await db("guides").where({ id }).first();

        res.status(200).json({
          message: "Like removido",
          liked: false,
          likes: updated?.likes || 0,
        });
      } else {
        try {
          await db("guide_likes").insert({
            user_id: userId,
            guide_id: id,
          });
          await db("guides").where({ id }).increment("likes", 1);
        } catch (insertError: any) {
          if (insertError.code !== "ER_DUP_ENTRY") {
            throw insertError;
          }
        }

        const updated = await db("guides").where({ id }).first();

        res.status(201).json({
          message: "Like adicionado",
          liked: true,
          likes: updated?.likes || 0,
        });
      }
    } catch (error) {
      console.error("Erro ao alternar like:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao processar like",
      });
    }
  }

  /**
   * Verifica se usuário curtiu um guia
   */
  static async checkUserLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(200).json({ liked: false });
        return;
      }

      const like = await db("guide_likes")
        .where({ user_id: userId, guide_id: id })
        .first();

      res.status(200).json({ liked: !!like });
    } catch (error) {
      console.error("Erro ao verificar like:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao verificar like",
      });
    }
  }

  /**
   * Busca estatísticas detalhadas de um guia
   */
  static async getGuideStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const guide = await db("guides").where({ id }).first();
      if (!guide) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      const favoritesCount = await db("guide_favorites")
        .where({ guide_id: id })
        .count("* as count")
        .first();

      let userHasLiked = false;
      let userHasFavorited = false;

      if (userId) {
        const like = await db("guide_likes")
          .where({ user_id: userId, guide_id: id })
          .first();
        userHasLiked = !!like;

        const favorite = await db("guide_favorites")
          .where({ user_id: userId, guide_id: id })
          .first();
        userHasFavorited = !!favorite;
      }

      res.status(200).json({
        guideId: guide.id,
        guideName: guide.name,
        stats: {
          likes: guide.likes || 0,
          favorites: favoritesCount?.count || 0,
          shares: guide.share_count || 0,
          rating: guide.rating || 0,
          reviews: guide.review_count || 0,
        },
        userInteractions: {
          hasLiked: userHasLiked,
          hasFavorited: userHasFavorited,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar estatísticas do guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar estatísticas",
      });
    }
  }

  /**
   * Toggle favorito de um guia
   */
  static async toggleFavorite(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { guideId } = req.body;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const guide = await db("guides").where({ id: guideId }).first();
      if (!guide) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      const existing = await db("guide_favorites")
        .where({ user_id: userId, guide_id: guideId })
        .first();

      if (existing) {
        await db("guide_favorites")
          .where({ user_id: userId, guide_id: guideId })
          .del();

        res.status(200).json({
          message: "Removido dos favoritos",
          favorited: false,
        });
      } else {
        try {
          await db("guide_favorites").insert({
            user_id: userId,
            guide_id: guideId,
          });
        } catch (insertError: any) {
          if (insertError.code !== "ER_DUP_ENTRY") {
            throw insertError;
          }
        }

        res.status(201).json({
          message: "Adicionado aos favoritos",
          favorited: true,
        });
      }
    } catch (error) {
      console.error("Erro ao alternar favorito do guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao alternar favorito",
      });
    }
  }

  /**
   * Busca guias favoritos do usuário
   */
  static async getUserFavorites(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const favorites = await db("guide_favorites")
        .join("guides", "guide_favorites.guide_id", "guides.id")
        .where("guide_favorites.user_id", userId)
        .select("guides.*", "guide_favorites.created_at as favorited_at")
        .orderBy("guide_favorites.created_at", "desc");

      const parsed = favorites.map((g) => ({
        ...g,
        specialties: typeof g.specialties === "string"
          ? JSON.parse(g.specialties)
          : g.specialties,
        languages: typeof g.languages === "string"
          ? JSON.parse(g.languages)
          : g.languages,
        verified: Boolean(g.verified),
      }));

      res.status(200).json({
        favorites: parsed,
        total: parsed.length,
      });
    } catch (error) {
      console.error("Erro ao buscar guias favoritos:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar guias favoritos",
      });
    }
  }

  /**
   * Verifica se guia está nos favoritos
   */
  static async checkFavorite(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { guideId } = req.params;

      if (!userId) {
        res.status(200).json({ favorited: false });
        return;
      }

      const favorite = await db("guide_favorites")
        .where({ user_id: userId, guide_id: guideId })
        .first();

      res.status(200).json({ favorited: !!favorite });
    } catch (error) {
      console.error("Erro ao verificar favorito:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao verificar favorito",
      });
    }
  }

  /**
   * Registra compartilhamento de um guia
   */
  static async shareGuide(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const guide = await db("guides").where({ id }).first();
      if (!guide) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      await db("guides").where({ id }).increment("share_count", 1);
      const updated = await db("guides").where({ id }).first();

      res.status(200).json({
        message: "Compartilhamento registrado",
        shareCount: updated?.share_count || 0,
      });
    } catch (error) {
      console.error("Erro ao registrar compartilhamento:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao registrar compartilhamento",
      });
    }
  }
}
