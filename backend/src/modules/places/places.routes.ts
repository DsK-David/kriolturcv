import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import reviewsRoutes from "../reviews/reviews.routes";
import { PlacesController } from "./PlacesController";

const router = Router();

router.get("/", PlacesController.getAllPlaces);
router.get("/:id", PlacesController.getPlaceById);

// Rotas de likes (requerem autenticação)
router.post("/:id/like", authenticate, PlacesController.toggleLike);
router.get("/:id/like/check", authenticate, PlacesController.checkUserLike);

// Avaliações (comentário + nota) — leitura pública, escrita autenticada.
router.use("/:id/reviews", reviewsRoutes);

// Estatísticas do lugar (autenticação opcional)
router.get("/:id/stats", PlacesController.getPlaceStats);

// Interações do usuário (requer autenticação)
router.get("/user/interactions", authenticate, PlacesController.getUserInteractions);

export default router;
