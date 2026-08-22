import { Router } from "express";
import { body } from "express-validator";
import { SharesController } from "../controllers/SharesController";
import { validate } from "../middleware/validator";
import { authenticate } from "../middleware/authenticate";

const router = Router();

// Rota pública - registrar compartilhamento (guest ou autenticado)
router.post(
  "/",
  validate([
    body("placeId").isInt().withMessage("ID do lugar inválido"),
    body("shareType")
      .isIn(["whatsapp", "facebook", "instagram", "twitter", "link", "other"])
      .withMessage("Tipo de compartilhamento inválido"),
    body("platformInfo").optional().isString(),
  ]),
  SharesController.sharePlace
);

// Rota pública - estatísticas de compartilhamento de um lugar
router.get("/place/:placeId", SharesController.getPlaceShares);

// Rota pública - lugares mais compartilhados
router.get("/top", SharesController.getMostSharedPlaces);

// Rotas autenticadas - histórico do usuário
router.get("/my-shares", authenticate, SharesController.getUserShares);

export default router;
