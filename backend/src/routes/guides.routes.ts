import { Router } from "express";
import { GuidesController } from "../controllers/GuidesController";
import { authenticate } from "../middleware/authenticate";
import { body } from "express-validator";
import { validate } from "../middleware/validator";

const router = Router();

// Rotas públicas
router.get("/", GuidesController.getAllGuides);

// Favoritos (requerem autenticação) - ANTES de /:id para evitar conflito
router.get("/favorites", authenticate, GuidesController.getUserFavorites);
router.post(
  "/favorites/toggle",
  authenticate,
  validate([body("guideId").isInt().withMessage("ID do guia inválido")]),
  GuidesController.toggleFavorite
);
router.get(
  "/favorites/check/:guideId",
  authenticate,
  GuidesController.checkFavorite
);

// Rotas com /:id
router.get("/:id", GuidesController.getGuideById);

// Estatísticas do guia (autenticação opcional para interações do user)
router.get("/:id/stats", GuidesController.getGuideStats);

// Likes (requerem autenticação)
router.post("/:id/like", authenticate, GuidesController.toggleLike);
router.get("/:id/like/check", authenticate, GuidesController.checkUserLike);

// Compartilhamento
router.post("/:id/share", authenticate, GuidesController.shareGuide);

export default router;
