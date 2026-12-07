import { Router } from "express";
import { telefonoController } from "../controllers/telefono.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
router.get("/", asyncHandler(telefonoController.list));
router.get("/usuario/:usuarioId", asyncHandler(telefonoController.listByUsuario));
router.post("/", asyncHandler(telefonoController.create));
router.put("/:id", asyncHandler(telefonoController.update));
router.delete("/:id", asyncHandler(telefonoController.remove));
export default router;
