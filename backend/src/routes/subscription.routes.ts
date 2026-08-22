import { Router } from "express";
import { SubscriptionController } from "../controllers/SubscriptionController";
import { authenticate } from "../middleware/authenticate";
import {
  loadSubscription,
  checkGuideContactsLimit,
} from "../middleware/checkSubscription";

const router = Router();

// Rota pública
router.get("/plans", SubscriptionController.getPlans);

// Rotas autenticadas
router.get(
  "/current",
  authenticate,
  loadSubscription,
  SubscriptionController.getCurrentPlan,
);
router.post(
  "/track-route",
  authenticate,
  loadSubscription,
  SubscriptionController.trackRouteUsage,
);
router.post(
  "/track-guide-contact",
  authenticate,
  loadSubscription,
  checkGuideContactsLimit,
  SubscriptionController.trackGuideContact,
);
router.post("/update-plan", authenticate, SubscriptionController.updatePlan);

export default router;
