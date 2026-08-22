import { Router } from "express";
import { body } from "express-validator";
import { PreferencesController } from "../controllers/PreferencesController";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validator";

const router = Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Obter preferências do usuário
router.get("/", PreferencesController.getPreferences);

// Atualizar preferência de notificações
router.patch(
  "/notifications",
  validate([
    body("enabled")
      .isBoolean()
      .withMessage("O campo 'enabled' deve ser booleano"),
  ]),
  PreferencesController.updateNotifications
);

// Atualizar preferência de serviços de localização
router.patch(
  "/location",
  validate([
    body("enabled")
      .isBoolean()
      .withMessage("O campo 'enabled' deve ser booleano"),
  ]),
  PreferencesController.updateLocationServices
);

// Atualizar idioma do aplicativo
router.patch(
  "/language",
  validate([
    body("language")
      .isIn(["pt-BR", "en", "es"])
      .withMessage("Idioma inválido. Use: pt-BR, en ou es"),
  ]),
  PreferencesController.updateLanguage
);

export default router;
