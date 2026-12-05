import { Router } from "express";
import { checkDatabase } from "../controllers/health.controller";

const router = Router();

router.get("/", (res, req) => {
    res.status(200).json({
        status: "ok"
    });
})

router.get("/db", checkDatabase);

export default router;