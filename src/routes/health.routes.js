import { Router } from "express";
import { checkDatabase } from "../controllers/health.controller.js";

const router = Router();

router.get("/", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

router.get("/db", checkDatabase);

export default router;