import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import auth from "./routes/auth.routes.js";
import health from "./routes/health.routes.js";
import { HttpError } from "./utils/http-error.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
export const app = express();
app.disable("x-powered-by");
app.use(helmet({ referrerPolicy: { policy: "no-referrer" } }));
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || env.origins.includes(origin)) return cb(null, true);
      cb(new HttpError(403, "Origen no permitido."));
    },
    allowedHeaders: ["Authorization", "Content-Type"],
    methods: ["GET", "POST", "OPTIONS"],
  }),
);
app.use(express.json({ limit: "32kb" }));
app.use("/health", health);
app.use("/api/auth", auth);
app.use((req, res, next) => next(new HttpError(404, "Ruta no encontrada.")));
app.use(errorMiddleware);
