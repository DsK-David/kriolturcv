import { Router } from "express";
import { param } from "express-validator";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validator";
import { TripsController } from "./TripsController";

const router = Router();

// Itineraries are private: every route needs a logged-in user, and every
// query is scoped to that user in TripsService (404 for anyone else's).
router.use(authenticate);

const positiveId = (name: string) => param(name).isInt({ min: 1 }).withMessage(`${name} inválido`);

router.get("/", TripsController.list);
router.post("/", TripsController.create);

router.get("/:id", validate([positiveId("id")]), TripsController.get);
router.patch("/:id", validate([positiveId("id")]), TripsController.update);
router.delete("/:id", validate([positiveId("id")]), TripsController.remove);

router.post("/:id/days", validate([positiveId("id")]), TripsController.addDay);
router.delete("/:id/days/:dayId", validate([positiveId("id"), positiveId("dayId")]), TripsController.removeDay);

router.post("/:id/days/:dayId/stops", validate([positiveId("id"), positiveId("dayId")]), TripsController.addStop);
router.put("/:id/days/:dayId/stops/order", validate([positiveId("id"), positiveId("dayId")]), TripsController.reorderStops);

router.patch("/:id/stops/:stopId", validate([positiveId("id"), positiveId("stopId")]), TripsController.updateStop);
router.delete("/:id/stops/:stopId", validate([positiveId("id"), positiveId("stopId")]), TripsController.removeStop);

export default router;
