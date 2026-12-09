import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export function requireAuth(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get("Authorization") || "");

  if (!match) return next(new HttpError(401, "Token requerido."));

  try {
    const p = jwt.verify(match[1], env.jwtSecret, { algorithms: ["HS256"] });
    if (
      !p ||
      typeof p.sub !== "string" ||
      !/^[1-9]\d*$/.test(p.sub) ||
      Number(p.sub) > 2147483647 ||
      typeof p.email !== "string" ||
      !p.email.trim() ||
      !Number.isInteger(p.iat) ||
      !Number.isInteger(p.exp) ||
      p.exp <= p.iat
    ) throw Error();

    req.auth = p;
    return next();
  } catch {
    return next(new HttpError(401, "El token es inválido o ha expirado."));
  }
}
