import { HttpError } from '../utils/http-error.js';

export function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);
  const known = error instanceof HttpError;
  const status = known ? error.status : 500;
  // No imprimir el error original: puede contener datos personales o tokens.
  if (status >= 500) console.error(`Reportes: error HTTP ${status}`);
  if (status === 401) res.set('WWW-Authenticate', 'Bearer');
  return res.status(status).json({
    error: known ? error.message : 'No fue posible completar la solicitud.',
    detalles: known ? error.detalles.filter(d => typeof d === 'string') : []
  });
}
