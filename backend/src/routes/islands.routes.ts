import { Router } from "express";
import { IslandsController } from "../controllers/IslandsController";

const router = Router();

router.get("/", IslandsController.getAllIslands);

export default router;
