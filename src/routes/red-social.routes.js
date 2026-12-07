import { Router } from "express";
import { redSocialController } from "../controllers/red-social.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
router.get("/", asyncHandler(redSocialController.list));
router.post("/", asyncHandler(redSocialController.create));
router.put("/:id", asyncHandler(redSocialController.update));
router.delete("/:id", asyncHandler(redSocialController.remove));
export default router;
