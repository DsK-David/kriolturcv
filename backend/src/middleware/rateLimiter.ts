import rateLimit from "express-rate-limit";
import { config } from "../config";

export const globalRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    error: "Muitas requisições",
    message:
      "Você excedeu o limite de requisições. Tente novamente mais tarde.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5,
  skipSuccessfulRequests: true,
  message: {
    error: "Muitas tentativas de login",
    message:
      "Você excedeu o limite de tentativas. Tente novamente em 15 minutos.",
  },
});

export const otpRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 3,
  message: {
    error: "Muitas tentativas de código",
    message:
      "Você excedeu o limite de tentativas. Tente novamente em 5 minutos.",
  },
});

// Limita o envio de push do OTP de login (login + resend-otp) para evitar
// spam de notificações por conta. Login com senha correta devolve 202 (2xx),
// então o authRateLimiter (skipSuccessfulRequests) não bloqueia reenvios.
export const otpSendLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 3,
  message: {
    error: "Muitos envios de código",
    message:
      "Você excedeu o limite de envio de códigos. Tente novamente em 5 minutos.",
  },
});
