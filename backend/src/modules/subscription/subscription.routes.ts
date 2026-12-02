import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { checkGuideContactsLimit, loadSubscription } from "../../middleware/checkSubscription";
import { SubscriptionController } from "./SubscriptionController";

const router = Router();

// Rota pública
router.get("/plans", SubscriptionController.getPlans);

// Rotas autenticadas
router.get("/current", authenticate, loadSubscription, SubscriptionController.getCurrentPlan);
router.post("/track-route", authenticate, loadSubscription, SubscriptionController.trackRouteUsage);
router.post(
  "/track-guide-contact",
  authenticate,
  loadSubscription,
  checkGuideContactsLimit,
  SubscriptionController.trackGuideContact
);
router.post("/update-plan", authenticate, SubscriptionController.updatePlan);

export default router;
