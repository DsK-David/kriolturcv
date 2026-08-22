import { Router } from "express";
import { body } from "express-validator";
import { AuthController } from "../controllers/AuthController";
import { PhoneService } from "../services/PhoneService";
import { validate } from "../middleware/validator";
import {
  authRateLimiter,
  otpRateLimiter,
  otpSendLimiter,
} from "../middleware/rateLimiter";
import { authenticate } from "../middleware/authenticate";

const router = Router();

// Rota pública para obter códigos de país suportados
router.get("/supported-countries", (_req, res) => {
  res.json(PhoneService.getSupportedCountries());
});

router.post(
  "/register",
  authRateLimiter,
  validate([
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Email inválido"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Senha deve ter no mínimo 8 caracteres"),
    body("name")
      .notEmpty()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Nome deve ter entre 2 e 100 caracteres"),
    body("country")
      .notEmpty()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("País é obrigatório"),
    body("phoneCountryCode")
      .optional({ checkFalsy: true })
      .isString()
      .matches(/^\+?\d{1,4}$/)
      .withMessage("Código do país inválido. Exemplo: +238, +55"),
    body("phoneNumber")
      .optional({ checkFalsy: true })
      .isString()
      .matches(/^[\d\s()-]+$/)
      .withMessage("Número de telefone deve conter apenas dígitos"),
  ]),
  AuthController.register
);

router.post(
  "/login",
  authRateLimiter,
  validate([
    body("email").isEmail().withMessage("Email inválido"),
    body("password").notEmpty().withMessage("Senha é obrigatória"),
    body("expoPushToken")
      .optional({ checkFalsy: true })
      .isString()
      .withMessage("Token de push inválido"),
    body("panel")
      .optional({ checkFalsy: true })
      .isIn(["admin"])
      .withMessage("Valor de panel inválido"),
  ]),
  AuthController.login
);

router.post(
  "/verify-otp",
  otpRateLimiter,
  validate([
    body("loginToken").notEmpty().withMessage("Token de login é obrigatório"),
    body("code")
      .isLength({ min: 6, max: 6 })
      .withMessage("Código deve ter 6 dígitos"),
  ]),
  AuthController.verifyOTP
);

router.post(
  "/resend-otp",
  otpSendLimiter,
  validate([
    body("loginToken").notEmpty().withMessage("Token de login é obrigatório"),
  ]),
  AuthController.resendOTP
);

router.post(
  "/refresh-token",
  validate([
    body("refreshToken").notEmpty().withMessage("Refresh token é obrigatório"),
  ]),
  AuthController.refreshToken
);

router.post("/logout", authenticate, AuthController.logout);

router.delete("/account", authenticate, AuthController.deleteAccount);

router.post(
  "/google",
  authRateLimiter,
  otpSendLimiter,
  validate([
    body().custom((_, { req }) => {
      if (!req.body.idToken && !req.body.accessToken) {
        throw new Error("Forneça idToken ou accessToken do Google");
      }
      return true;
    }),
    body("expoPushToken")
      .optional({ checkFalsy: true })
      .isString()
      .withMessage("Token de push inválido"),
  ]),
  AuthController.googleLogin
);

router.post(
  "/forgot-password",
  authRateLimiter,
  validate([
    body("email").isEmail().normalizeEmail().withMessage("Email inválido"),
  ]),
  AuthController.forgotPassword
);

router.post(
  "/reset-password",
  authRateLimiter,
  validate([
    body("email").isEmail().normalizeEmail().withMessage("Email inválido"),
    body("code")
      .isLength({ min: 6, max: 6 })
      .withMessage("Código deve ter 6 dígitos"),
    body("newPassword")
      .isLength({ min: 8 })
      .withMessage("Nova senha deve ter no mínimo 8 caracteres"),
  ]),
  AuthController.resetPassword
);

router.post(
  "/push-token",
  authenticate,
  validate([
    body("expoPushToken").notEmpty().withMessage("Push token é obrigatório"),
  ]),
  AuthController.updatePushToken
);

export default router;
