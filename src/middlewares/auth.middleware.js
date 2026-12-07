import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next(new HttpError(401, "Se requiere un token Bearer."));
  }

  const token = authorization.slice(7).trim();
  if (!token) {
    return next(new HttpError(401, "El token de autenticación está vacío."));
  }

  try {
    req.auth = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return next(new HttpError(401, "El token es inválido o ha expirado."));
  }
}
