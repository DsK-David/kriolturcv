import { Router } from "express";
import { body } from "express-validator";
import { ProfileController } from "../controllers/ProfileController";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validator";

const router = Router();

router.use(authenticate);

router.get("/", ProfileController.getProfile);
router.patch(
  "/",
  validate([
    body("name").optional().notEmpty().withMessage("Nome não pode ser vazio"),
    body("phone")
      .optional()
      .isMobilePhone("any")
      .withMessage("Telefone inválido"),
    body("avatarUrl").optional().isURL().withMessage("URL do avatar inválida"),
  ]),
  ProfileController.updateProfile
);

export default router;
