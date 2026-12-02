import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/authenticate";
import { CheckUserLikeUseCase } from "./CheckUserLikeUseCase";
import { GetAllPlacesUseCase } from "./GetAllPlacesUseCase";
import { GetPlaceByIdUseCase, PlaceNotFoundError as PlaceNotFoundOnGet } from "./GetPlaceByIdUseCase";
import { GetPlaceStatsUseCase, PlaceNotFoundError as PlaceNotFoundOnStats } from "./GetPlaceStatsUseCase";
import { GetUserInteractionsUseCase } from "./GetUserInteractionsUseCase";
import { KnexPlacesRepository } from "./PlacesRepository";
import { PlaceNotFoundError as PlaceNotFoundOnLike, ToggleLikeUseCase } from "./ToggleLikeUseCase";

// Manual DI: one repository instance, shared by the module's use cases.
const repository = new KnexPlacesRepository();
const getAllPlaces = new GetAllPlacesUseCase(repository);
const getPlaceById = new GetPlaceByIdUseCase(repository);
const toggleLike = new ToggleLikeUseCase(repository);
const checkUserLike = new CheckUserLikeUseCase(repository);
const getPlaceStats = new GetPlaceStatsUseCase(repository);
const getUserInteractions = new GetUserInteractionsUseCase(repository);

/**
 * Interface-adapter layer only: parses `req`/`res`, maps use-case results and
 * errors to HTTP responses. No `db()` import, no business rule lives here —
 * see the use-case classes in this module for that.
 */
export class PlacesController {
  static async getAllPlaces(req: Request, res: Response): Promise<void> {
    try {
      const { island, category, search, limit, offset } = req.query;
      const result = await getAllPlaces.execute({
        island: island as string | undefined,
        category: category as string | undefined,
        search: search as string | undefined,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined,
      });
      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao buscar lugares:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar lugares turísticos" });
    }
  }

  static async getPlaceById(req: Request, res: Response): Promise<void> {
    try {
      const place = await getPlaceById.execute(Number(req.params.id));
      res.status(200).json(place);
    } catch (error) {
      if (error instanceof PlaceNotFoundOnGet) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }
      console.error("Erro ao buscar lugar:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar lugar" });
    }
  }

  static async toggleLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Autenticação necessária para curtir lugares" });
        return;
      }

      const result = await toggleLike.execute({ userId, placeId: Number(req.params.id) });

      res.status(result.liked ? 201 : 200).json({
        message: result.liked ? "Like adicionado" : "Like removido",
        liked: result.liked,
        likes: result.likes,
      });
    } catch (error) {
      if (error instanceof PlaceNotFoundOnLike) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }
      console.error("Erro ao alternar like:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao processar like" });
    }
  }

  static async checkUserLike(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await checkUserLike.execute({ userId: req.user?.userId, placeId: Number(req.params.id) });
      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao verificar like:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao verificar like" });
    }
  }

  static async getPlaceStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await getPlaceStats.execute({ placeId: Number(req.params.id), userId: req.user?.userId });
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof PlaceNotFoundOnStats) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }
      console.error("Erro ao buscar estatísticas do lugar:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar estatísticas" });
    }
  }

  static async getUserInteractions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }
      const result = await getUserInteractions.execute(userId);
      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao buscar interações do usuário:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar interações" });
    }
  }
}
