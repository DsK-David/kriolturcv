import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

export class SharesController {
  /**
   * Registra um compartilhamento de lugar
   */
  static async sharePlace(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { placeId, shareType, platformInfo } = req.body;
      const userId = req.user?.userId || null; // Opcional para guests

      // Verificar se o lugar existe
      const place = await db("tourist_places").where({ id: placeId }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      // Registrar o compartilhamento
      await db("shares").insert({
        user_id: userId,
        place_id: placeId,
        share_type: shareType,
        platform_info: platformInfo || null,
      });

      // Incrementar contador de shares no lugar
      await db("tourist_places")
        .where({ id: placeId })
        .increment("share_count", 1);

      // Buscar total atualizado
      const updatedPlace = await db("tourist_places")
        .where({ id: placeId })
        .first();

      res.status(201).json({
        message: "Compartilhamento registrado com sucesso",
        shareCount: updatedPlace?.share_count || 0,
      });
    } catch (error) {
      console.error("Erro ao registrar compartilhamento:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao registrar compartilhamento",
      });
    }
  }

  /**
   * Busca estatísticas de compartilhamento de um lugar
   */
  static async getPlaceShares(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { placeId } = req.params;

      const place = await db("tourist_places").where({ id: placeId }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      // Total de shares
      const totalShares = place.share_count || 0;

      // Shares por tipo
      const sharesByType = await db("shares")
        .where({ place_id: placeId })
        .select("share_type")
        .count("* as count")
        .groupBy("share_type");

      // Shares recentes (últimos 10)
      const recentShares = await db("shares")
        .where({ place_id: placeId })
        .orderBy("created_at", "desc")
        .limit(10)
        .select("share_type", "created_at", "platform_info");

      res.status(200).json({
        placeId: parseInt(placeId),
        placeName: place.name,
        totalShares,
        sharesByType,
        recentShares,
      });
    } catch (error) {
      console.error("Erro ao buscar shares do lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar estatísticas de compartilhamento",
      });
    }
  }

  /**
   * Busca histórico de compartilhamentos do usuário
   */
  static async getUserShares(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      const shares = await db("shares")
        .join("tourist_places", "shares.place_id", "tourist_places.id")
        .where("shares.user_id", userId)
        .select(
          "shares.id",
          "shares.share_type",
          "shares.platform_info",
          "shares.created_at",
          "tourist_places.id as place_id",
          "tourist_places.name as place_name",
          "tourist_places.island",
          "tourist_places.image_url"
        )
        .orderBy("shares.created_at", "desc");

      res.status(200).json({
        shares,
        total: shares.length,
      });
    } catch (error) {
      console.error("Erro ao buscar compartilhamentos do usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar histórico de compartilhamentos",
      });
    }
  }

  /**
   * Busca lugares mais compartilhados
   */
  static async getMostSharedPlaces(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const { limit = 10 } = req.query;

      const places = await db("tourist_places")
        .where("share_count", ">", 0)
        .orderBy("share_count", "desc")
        .limit(Number(limit))
        .select("*");

      res.status(200).json({
        places,
        total: places.length,
      });
    } catch (error) {
      console.error("Erro ao buscar lugares mais compartilhados:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar lugares mais compartilhados",
      });
    }
  }
}
