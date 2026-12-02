import { Router } from "express";
import { DirectionsController } from "./DirectionsController";

const router = Router();

// Public — same as /places: a guest browsing the map shouldn't need to log in to get directions.
router.get("/", DirectionsController.getRoute);

export default router;
