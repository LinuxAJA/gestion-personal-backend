import { Router } from "express";
import { healthController } from "../controllers/health.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
router.get("/", healthController.basic);
router.get("/db", asyncHandler(healthController.database));
export default router;
