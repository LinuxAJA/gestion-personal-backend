import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { ReporteController } from '../controllers/reporte.controller.js';

export function reporteRoutes(service, jwtSecret) {
  const router = Router();
  const controller = new ReporteController(service);
  router.get('/personas', authenticate(jwtSecret), controller.personas);
  return router;
}
