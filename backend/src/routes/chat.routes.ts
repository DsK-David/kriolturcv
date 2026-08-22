import { Router } from "express";
import { authenticate } from "../middleware/authenticate";
import { loadSubscription, checkGuideContactsLimit } from "../middleware/checkSubscription";
import { ChatController } from "../controllers/ChatController";

const router = Router();

router.use(authenticate);

router.get("/conversations", ChatController.getConversations);
router.get("/conversations/:id", ChatController.getConversation);
router.post(
  "/conversations",
  loadSubscription,
  checkGuideContactsLimit,
  ChatController.createOrGetConversation
);
router.post("/conversations/:id/messages", ChatController.sendMessage);
router.patch("/conversations/:id/read", ChatController.markAsRead);
router.get("/unread", ChatController.getUnreadCount);
router.delete("/conversations/:id", ChatController.deleteConversation);

export default router;
