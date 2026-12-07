import { HttpError } from "../utils/http-error.js";

export function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  // Errores conocidos de PostgreSQL.
  if (error?.code === "23505") {
    return res.status(409).json({
      error: "Conflicto de integridad",
      message: "Ya existe un registro con un valor que debe ser único."
    });
  }

  if (error?.code === "23503") {
    return res.status(409).json({
      error: "Conflicto de integridad",
      message: "La operación no puede realizarse porque existen registros relacionados o la referencia no existe."
    });
  }

  if (error?.code === "23514" || error?.code === "22P02" || error?.code === "22007") {
    return res.status(400).json({
      error: "Datos inválidos",
      message: "Uno o más valores no cumplen el formato o las restricciones de la base de datos."
    });
  }

  const status = error instanceof HttpError ? error.status : 500;
  const payload = {
    error: status >= 500 ? "Error interno" : "Solicitud inválida",
    message: status >= 500 ? "Ocurrió un error interno en el servidor." : error.message
  };

  if (error instanceof HttpError && error.details) payload.details = error.details;

  if (status >= 500) {
    console.error({
      message: error.message,
      code: error.code,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    });
  }

  return res.status(status).json(payload);
}
