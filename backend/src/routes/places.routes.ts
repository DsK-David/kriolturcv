import { Router } from "express";
import { PlacesController } from "../controllers/PlacesController";
import { authenticate } from "../middleware/authenticate";

const router = Router();

router.get("/", PlacesController.getAllPlaces);
router.get("/:id", PlacesController.getPlaceById);

// Rotas de likes (requerem autenticação)
router.post("/:id/like", authenticate, PlacesController.toggleLike);
router.get("/:id/like/check", authenticate, PlacesController.checkUserLike);

// Estatísticas do lugar (autenticação opcional)
router.get("/:id/stats", PlacesController.getPlaceStats);

// Interações do usuário (requer autenticação)
router.get(
  "/user/interactions",
  authenticate,
  PlacesController.getUserInteractions
);

export default router;
