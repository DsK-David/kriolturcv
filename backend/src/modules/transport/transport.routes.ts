import { Router } from "express";
import rateLimit from "express-rate-limit";
import { TransportController } from "./TransportController";

const router = Router();

// Each uncached quote is a server-to-server call to a partner: cap it per IP
// on top of the global limiter and the 60 s cache.
const quoteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: "Muitas requisições", message: "Tente novamente daqui a pouco." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public — same as /directions: a guest browsing the map can see the price.
router.post("/quote", quoteLimiter, TransportController.quote);

export default router;
