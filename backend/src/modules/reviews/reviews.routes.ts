import { Router } from "express";
import { body } from "express-validator";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validator";
import { ReviewsController } from "./ReviewsController";

// Mounted at /places/:id/reviews (see places.routes.ts) — `mergeParams` lets
// this router see the parent's `:id`.
const router = Router({ mergeParams: true });

router.get("/", ReviewsController.getPlaceReviews);

router.post(
  "/",
  authenticate,
  validate([
    body("rating").isFloat({ min: 1, max: 5 }).withMessage("Avaliação deve ser entre 1 e 5"),
    body("comment").isString().trim().isLength({ min: 1, max: 1000 }).withMessage("Comentário obrigatório (até 1000 caracteres)"),
  ]),
  ReviewsController.submitReview
);

router.delete("/", authenticate, ReviewsController.deleteReview);

export default router;
