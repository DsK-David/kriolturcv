import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

export class FavoritesController {
  static async getUserFavorites(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      const favorites = await db("favorites")
        .join("tourist_places", "favorites.place_id", "tourist_places.id")
        .where("favorites.user_id", userId)
        .select("tourist_places.*", "favorites.created_at as favorited_at")
        .orderBy("favorites.created_at", "desc");

      res.status(200).json({
        favorites,
        total: favorites.length,
      });
    } catch (error) {
      console.error("Erro ao buscar favoritos:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar favoritos",
      });
    }
  }

  static async toggleFavorite(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { placeId } = req.body;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      // Verificar se lugar existe
      const place = await db("tourist_places").where({ id: placeId }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      // Verificar se já está nos favoritos
      const existing = await db("favorites")
        .where({ user_id: userId, place_id: placeId })
        .first();

      if (existing) {
        // Remover dos favoritos — só decrementa se a linha realmente existia
        const deletedCount = await db("favorites")
          .where({ user_id: userId, place_id: placeId })
          .del();

        if (deletedCount > 0) {
          await db("user_profiles")
            .where({ user_id: userId })
            .decrement("favorite_count", 1);
        }

        res.status(200).json({
          message: "Removido dos favoritos",
          favorited: false,
        });
      } else {
        // Adicionar aos favoritos — constraint unique(user_id, place_id) protege
        // contra duplicata concorrente; tratamos como sucesso idempotente.
        try {
          await db("favorites").insert({
            user_id: userId,
            place_id: placeId,
          });
          await db("user_profiles")
            .where({ user_id: userId })
            .increment("favorite_count", 1);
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
      console.error("Erro ao alternar favorito:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao alternar favorito",
      });
    }
  }

  static async checkFavorite(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { placeId } = req.params;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      const favorite = await db("favorites")
        .where({ user_id: userId, place_id: placeId })
        .first();

      res.status(200).json({
        favorited: !!favorite,
      });
    } catch (error) {
      console.error("Erro ao verificar favorito:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao verificar favorito",
      });
    }
  }
}
