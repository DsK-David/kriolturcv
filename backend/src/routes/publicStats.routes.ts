import { Router } from "express";
import { PublicStatsController } from "../controllers/PublicStatsController";
import { requireApiKey } from "../middleware/requireApiKey";

const router = Router();

router.get("/summary", requireApiKey, PublicStatsController.getSummary);

export default router;
