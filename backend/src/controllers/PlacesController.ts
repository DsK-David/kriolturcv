import { Request, Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

const MAX_PAGE_LIMIT = 100;

// Coordenadas de Cabo Verde: lat 14.8°-17.2°N, lon 22.6°-25.4°W
const CAPE_VERDE_BOUNDS = {
  minLat: 14.8,
  maxLat: 17.2,
  minLon: -25.4,
  maxLon: -22.6,
};

function validateCapeVerdeCoordinates(
  latitude: number,
  longitude: number
): boolean {
  return (
    latitude >= CAPE_VERDE_BOUNDS.minLat &&
    latitude <= CAPE_VERDE_BOUNDS.maxLat &&
    longitude >= CAPE_VERDE_BOUNDS.minLon &&
    longitude <= CAPE_VERDE_BOUNDS.maxLon
  );
}

export class PlacesController {
  static async getAllPlaces(req: Request, res: Response): Promise<void> {
    try {
      const { island, category, search, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("tourist_places");

      if (island) {
        query = query.where("island", island as string);
      }

      if (category) {
        query = query.where("category", category as string);
      }

      if (search) {
        query = query.where((builder) => {
          builder
            .where("name", "like", `%${search}%`)
            .orWhere("description", "like", `%${search}%`)
            .orWhere("island", "like", `%${search}%`);
        });
      }

      const places = await query
        .clone()
        .select("*")
        .orderBy("rating", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      // Validar coordenadas de todos os lugares (log de warning se inválidos)
      places.forEach((place) => {
        if (!validateCapeVerdeCoordinates(place.latitude, place.longitude)) {
          console.warn(
            `⚠️  Lugar "${place.name}" possui coordenadas fora de Cabo Verde: ${place.latitude}, ${place.longitude}`
          );
        }
      });

      const total = await query.clone().count("* as count").first();

      res.status(200).json({
        places,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar lugares:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar lugares turísticos",
      });
    }
  }

  static async getPlaceById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const place = await db("tourist_places").where({ id }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      res.status(200).json(place);
    } catch (error) {
      console.error("Erro ao buscar lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar lugar",
      });
    }
  }

  /**
   * Toggle like em um lugar (adiciona ou remove)
   * Requer autenticação para rastrear usuário
   */
  static async toggleLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Autenticação necessária para curtir lugares",
        });
        return;
      }

      // Verificar se lugar existe
      const place = await db("tourist_places").where({ id }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      // Verificar se usuário já curtiu
      const existingLike = await db("place_likes")
        .where({ user_id: userId, place_id: id })
        .first();

      if (existingLike) {
        // Remover like — só decrementa se a linha realmente existia (evita
        // double-decrement se duas requisições concorrentes chegarem aqui juntas).
        const deletedCount = await db("place_likes")
          .where({ user_id: userId, place_id: id })
          .del();

        if (deletedCount > 0) {
          await db("tourist_places").where({ id }).decrement("likes", 1);
        }

        const updatedPlace = await db("tourist_places").where({ id }).first();

        res.status(200).json({
          message: "Like removido",
          liked: false,
          likes: updatedPlace?.likes || 0,
        });
      } else {
        // Adicionar like — se duas requisições concorrentes passarem pelo check
        // acima ao mesmo tempo, a constraint unique(user_id, place_id) rejeita
        // a segunda; tratamos isso como sucesso idempotente em vez de 500.
        try {
          await db("place_likes").insert({
            user_id: userId,
            place_id: id,
          });
          await db("tourist_places").where({ id }).increment("likes", 1);
        } catch (insertError: any) {
          if (insertError.code !== "ER_DUP_ENTRY") {
            throw insertError;
          }
        }

        const updatedPlace = await db("tourist_places").where({ id }).first();

        res.status(201).json({
          message: "Like adicionado",
          liked: true,
          likes: updatedPlace?.likes || 0,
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
   * Verifica se usuário curtiu um lugar
   */
  static async checkUserLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(200).json({ liked: false });
        return;
      }

      const like = await db("place_likes")
        .where({ user_id: userId, place_id: id })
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
   * Busca estatísticas detalhadas de um lugar
   */
  static async getPlaceStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const place = await db("tourist_places").where({ id }).first();

      if (!place) {
        res.status(404).json({
          error: "Lugar não encontrado",
        });
        return;
      }

      // Contar favoritos
      const favoritesCount = await db("favorites")
        .where({ place_id: id })
        .count("* as count")
        .first();

      // Verificar se usuário interagiu
      let userHasLiked = false;
      let userHasFavorited = false;

      if (userId) {
        const like = await db("place_likes")
          .where({ user_id: userId, place_id: id })
          .first();
        userHasLiked = !!like;

        const favorite = await db("favorites")
          .where({ user_id: userId, place_id: id })
          .first();
        userHasFavorited = !!favorite;
      }

      res.status(200).json({
        placeId: place.id,
        placeName: place.name,
        stats: {
          likes: place.likes || 0,
          favorites: favoritesCount?.count || 0,
          shares: place.share_count || 0,
          rating: place.rating || 0,
        },
        userInteractions: {
          hasLiked: userHasLiked,
          hasFavorited: userHasFavorited,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar estatísticas do lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar estatísticas",
      });
    }
  }

  /**
   * Busca todas as interações do usuário (likes, favoritos)
   */
  static async getUserInteractions(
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

      // Lugares curtidos
      const likedPlaces = await db("place_likes")
        .join("tourist_places", "place_likes.place_id", "tourist_places.id")
        .where("place_likes.user_id", userId)
        .select("tourist_places.*", "place_likes.created_at as liked_at")
        .orderBy("place_likes.created_at", "desc");

      // Lugares favoritados
      const favoritedPlaces = await db("favorites")
        .join("tourist_places", "favorites.place_id", "tourist_places.id")
        .where("favorites.user_id", userId)
        .select("tourist_places.*", "favorites.created_at as favorited_at")
        .orderBy("favorites.created_at", "desc");

      res.status(200).json({
        likes: {
          places: likedPlaces,
          total: likedPlaces.length,
        },
        favorites: {
          places: favoritedPlaces,
          total: favoritedPlaces.length,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar interações do usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar interações",
      });
    }
  }
}
