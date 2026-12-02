import { Router } from "express";
import { FeedController } from "./FeedController";

const router = Router();

router.get("/", FeedController.getFeed);

export default router;
