import { Router } from "express";
import { perfilSocialController } from "../controllers/perfil-social.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
router.get("/", asyncHandler(perfilSocialController.list));
router.get("/usuario/:usuarioId", asyncHandler(perfilSocialController.listByUsuario));
router.post("/", asyncHandler(perfilSocialController.create));
router.put("/:redSocialId/:usuarioId", asyncHandler(perfilSocialController.update));
router.delete("/:redSocialId/:usuarioId", asyncHandler(perfilSocialController.remove));
export default router;
