import { Router } from "express";
import { usuarioController } from "../controllers/usuario.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
router.get("/", asyncHandler(usuarioController.list));
router.get("/:id", asyncHandler(usuarioController.get));
router.post("/", asyncHandler(usuarioController.create));
router.put("/:id", asyncHandler(usuarioController.update));
router.delete("/:id", asyncHandler(usuarioController.remove));
export default router;
