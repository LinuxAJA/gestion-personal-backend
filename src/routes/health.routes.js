import { Router } from 'express';
import { HealthController } from '../controllers/health.controller.js';

export function healthRoutes(repository) {
  const router = Router();
  const controller = new HealthController(repository);
  router.get('/', controller.basic);
  router.get('/gestion', controller.gestion);
  return router;
}
