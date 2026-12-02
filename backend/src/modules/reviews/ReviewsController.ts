import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/authenticate";
import { CreateOrUpdateReviewUseCase, PlaceNotFoundError } from "./CreateOrUpdateReviewUseCase";
import { DeleteReviewUseCase, ReviewNotFoundError } from "./DeleteReviewUseCase";
import { ListPlaceReviewsUseCase } from "./ListPlaceReviewsUseCase";
import { KnexReviewsRepository } from "./ReviewsRepository";

// Manual DI: one repository instance, shared by the module's use cases. No DI
// framework — the project is small enough that a constructor call is clearer.
const repository = new KnexReviewsRepository();
const listPlaceReviews = new ListPlaceReviewsUseCase(repository);
const createOrUpdateReview = new CreateOrUpdateReviewUseCase(repository);
const deleteReview = new DeleteReviewUseCase(repository);

/**
 * Interface-adapter layer only: parses `req`/`res`, maps use-case results and
 * errors to HTTP responses. No `db()` import, no business rule lives here —
 * see the use-case classes in this module for that.
 */
export class ReviewsController {
  static async getPlaceReviews(req: Request, res: Response): Promise<void> {
    try {
      const placeId = Number(req.params.id);
      const { limit, offset } = req.query;

      const result = await listPlaceReviews.execute({
        placeId,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined,
      });

      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao buscar avaliações:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar avaliações" });
    }
  }

  static async submitReview(req: AuthRequest, res: Response): Promise<void> {
    try {
      const placeId = Number(req.params.id);
      const userId = req.user?.userId;
      const { rating, comment } = req.body;

      if (!userId) {
        res.status(401).json({ error: "Autenticação necessária para avaliar" });
        return;
      }

      const result = await createOrUpdateReview.execute({ placeId, userId, rating, comment });

      res.status(result.created ? 201 : 200).json({
        message: result.created ? "Avaliação criada" : "Avaliação atualizada",
      });
    } catch (error) {
      if (error instanceof PlaceNotFoundError) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }
      console.error("Erro ao enviar avaliação:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao enviar avaliação" });
    }
  }

  static async deleteReview(req: AuthRequest, res: Response): Promise<void> {
    try {
      const placeId = Number(req.params.id);
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Autenticação necessária" });
        return;
      }

      await deleteReview.execute({ placeId, userId });

      res.status(200).json({ message: "Avaliação removida" });
    } catch (error) {
      if (error instanceof ReviewNotFoundError) {
        res.status(404).json({ error: "Avaliação não encontrada" });
        return;
      }
      console.error("Erro ao remover avaliação:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao remover avaliação" });
    }
  }
}
