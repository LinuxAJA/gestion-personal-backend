import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { GestionRepository } from './repositories/gestion.repository.js';
import { ReporteService } from './services/reporte.service.js';
import { reporteRoutes } from './routes/reporte.routes.js';
import { healthRoutes } from './routes/health.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { HttpError } from './utils/http-error.js';

export function createApp(config, { fetchImpl = globalThis.fetch } = {}) {
  const app = express();
  const repository = new GestionRepository({ ...config, fetchImpl });
  const service = new ReporteService(repository, config.timeZone);
  app.disable('x-powered-by');
  app.disable('etag');
  app.use(helmet());
  app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use(cors({
    origin(origin, callback) {
      if (!origin || config.origins.includes(origin)) return callback(null, true);
      return callback(new HttpError(403, 'Origen no permitido.'));
    },
    methods: ['GET', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    exposedHeaders: ['Content-Disposition']
  }));
  app.use('/health', healthRoutes(repository));
  app.use('/api/reportes', reporteRoutes(service, config.jwtSecret));
  app.use((req, res, next) => next(new HttpError(404, 'Ruta no encontrada.')));
  app.use(errorMiddleware);
  return app;
}
