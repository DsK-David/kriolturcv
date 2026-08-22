import { Router } from "express";
import { body } from "express-validator";
import { FavoritesController } from "../controllers/FavoritesController";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validator";
import { loadSubscription, checkFavoritesLimit } from "../middleware/checkSubscription";

const router = Router();

router.use(authenticate);
router.use(loadSubscription);

router.get("/", FavoritesController.getUserFavorites);
router.post(
  "/toggle",
  checkFavoritesLimit,
  validate([body("placeId").isInt().withMessage("ID do lugar inválido")]),
  FavoritesController.toggleFavorite
);
router.get("/check/:placeId", FavoritesController.checkFavorite);

export default router;
