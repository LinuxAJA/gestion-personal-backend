import { HttpError } from "./utils/http-error.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { requireAuth } from "./middlewares/auth.middleware.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import healthRoutes from "./routes/health.routes.js";
import usuarioRoutes from "./routes/usuario.routes.js";
import telefonoRoutes from "./routes/telefono.routes.js";
import redSocialRoutes from "./routes/red-social.routes.js";
import perfilSocialRoutes from "./routes/perfil-social.routes.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.corsOrigin.includes(origin)) return callback(null,true);
    return callback(new HttpError(403,"Origen no permitido."));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));

// Health checks son públicos para que Render pueda comprobar el servicio.
app.use("/health", healthRoutes);

// Todos los endpoints de negocio requieren un JWT válido.
app.use("/api", requireAuth);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/telefonos", telefonoRoutes);
app.use("/api/redes-sociales", redSocialRoutes);
app.use("/api/perfiles-sociales", perfilSocialRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
