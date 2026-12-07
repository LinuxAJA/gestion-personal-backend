import { oauthService as service } from "../services/oauth.service.js";
import { AuthModel as M } from "../models/auth.model.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
const options = {
  httpOnly: true,
  secure: env.production,
  sameSite: "lax",
  path: "/api/auth",
};
const cookieName = (p) => `oauth_${p}`;
function cookie(req, name) {
  return (req.headers.cookie || "")
    .split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith(name + "="))
    ?.slice(name.length + 1);
}
export class OAuthController {
  start(provider) {
    return async (req, res) => {
      const r = await service.start(provider, req.query.code_challenge);
      res.cookie(cookieName(provider), r.correlation, {
        ...options,
        maxAge: 600000,
      });
      res.redirect(r.url);
    };
  }
  callback(provider) {
    return async (req, res) => {
      const t = await service.consume(
        provider,
        req.query.state,
        cookie(req, cookieName(provider)),
      );
      res.clearCookie(cookieName(provider), options);
      if (req.query.error)
        return res.redirect(
          service.redirect({ error: "autorizacion_cancelada" }),
        );
      try {
        res.redirect(
          service.redirect(await service.callback(t, req.query.code)),
        );
      } catch (e) {
        if (e instanceof HttpError || e.code === "23505") {
          const error =
            e.status === 429
              ? "limite_verificacion"
              : e.status === 409 || e.code === "23505"
                ? "conflicto_identidad"
                : e.status === 400
                  ? "identidad_incompleta"
                  : "proveedor_no_disponible";
          return res.redirect(service.redirect({ error }));
        }
        throw e;
      }
    };
  }
  async verify(req, res) {
    const b = M.object(req.body);
    res.json(await service.verify(M.token(b.desafio), M.codigo(b.codigo)));
  }
  async resend(req, res) {
    res.json(await service.resend(M.token(M.object(req.body).desafio)));
  }
  async exchange(req, res) {
    const b = M.object(req.body);
    res.json(await service.exchange(M.token(b.codigo, 401), b.code_verifier));
  }
  result(req, res) {
    const q = req.query;
    if (q.error) {
      const errors = {
        autorizacion_cancelada: [400, "Autorización cancelada o rechazada."],
        identidad_incompleta: [
          400,
          "El proveedor no entregó los datos necesarios.",
        ],
        conflicto_identidad: [409, "Conflicto de identidad OAuth."],
        limite_verificacion: [429, "Límite de verificación alcanzado."],
        proveedor_no_disponible: [502, "Proveedor no disponible."],
        envio_fallido: [503, "No fue posible enviar el código."],
      };
      const [status, msg] = (typeof q.error === "string" &&
      Object.hasOwn(errors, q.error)
        ? errors[q.error]
        : null) || [400, "Autorización inválida."];
      throw new HttpError(
        status,
        msg,
        q.error === "envio_fallido"
          ? [`Desafío: ${M.token(q.desafio)}`, "Solicite el reenvío."]
          : [],
      );
    }
    if (q.desafio)
      return res.json({
        verificacion_requerida: true,
        desafio: M.token(q.desafio),
      });
    res.json({ codigo: M.token(q.codigo) });
  }
}
