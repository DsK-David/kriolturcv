import { Router } from "express";
import authRoutes from "./auth.routes";
import feedRoutes from "./feed.routes";
import islandsRoutes from "./islands.routes";
import placesRoutes from "./places.routes";
import guidesRoutes from "./guides.routes";
import favoritesRoutes from "./favorites.routes";
import sharesRoutes from "./shares.routes";
import profileRoutes from "./profile.routes";
import preferencesRoutes from "./preferences.routes";
import subscriptionRoutes from "./subscription.routes";
import chatRoutes from "./chat.routes";
import adminRoutes from "./admin.routes";
import publicStatsRoutes from "./publicStats.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/feed", feedRoutes);
router.use("/islands", islandsRoutes);
router.use("/places", placesRoutes);
router.use("/guides", guidesRoutes);
router.use("/favorites", favoritesRoutes);
router.use("/shares", sharesRoutes);
router.use("/profile", profileRoutes);
router.use("/preferences", preferencesRoutes);
router.use("/subscription", subscriptionRoutes);
router.use("/chat", chatRoutes);
router.use("/admin", adminRoutes);
router.use("/public/stats", publicStatsRoutes);

export default router;
