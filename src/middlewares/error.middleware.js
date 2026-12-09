import { HttpError } from "../utils/http-error.js";

export function notFoundHandler(req, res, next) {
  next(new HttpError(404, "Ruta no encontrada."));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = 500,
    message = "Ocurrió un error interno en el servidor.",
    detalles = [];
  if (error instanceof HttpError) {
    status = error.status;
    message = error.message;
    detalles = Array.isArray(error.details)
      ? error.details.map((x) =>
          typeof x === "string" ? x : String(x?.mensaje ?? "Dato inválido."),
        )
      : [];
  } else if (["23505", "23503"].includes(error?.code)) {
    status = 409;
    message =
      error.code === "23505"
        ? "Ya existe un registro con un valor único."
        : "La referencia no existe o tiene registros asociados.";
  } else if (
    ["23514", "22P02", "22007", "22008", "22001", "22003", "23502"].includes(
      error?.code,
    )
  ) {
    status = 400;
    message = "Datos incompatibles con las restricciones de la base de datos.";
  } else if (error?.type === "entity.parse.failed") {
    status = 400;
    message = "JSON mal formado.";
  } else if (error?.type === "entity.too.large") {
    status = 413;
    message = "El cuerpo supera el límite permitido.";
  } else if (
    ["encoding.unsupported", "charset.unsupported"].includes(error?.type)
  ) {
    status = 415;
    message = "Codificación no admitida.";
  }
  if (status >= 500) {
    console.error("Error de gestión:", {
      name: error.name,
      code: error.code,
      message: error.message,
      stack: error.stack,
    });
  }
  return res.status(status).json({ error: message, detalles });
}
