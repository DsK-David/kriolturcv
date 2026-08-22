import { Router } from "express";
import { FeedController } from "../controllers/FeedController";

const router = Router();

router.get("/", FeedController.getFeed);

export default router;
