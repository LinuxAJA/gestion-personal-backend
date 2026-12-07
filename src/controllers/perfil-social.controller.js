import { perfilSocialService } from "../services/perfil-social.service.js";
import {PerfilSocialModel} from "../models/perfil-social.model.js";

function positiveId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const perfilSocialController = {
  async list(req, res) {
    res.json({ data: await perfilSocialService.list() });
  },

  async listByUsuario(req, res) {
    const usuarioId = positiveId(req.params.usuarioId);
    if (!usuarioId) return res.status(400).json({ message: "usuarioId debe ser un entero positivo." });
    res.json({ data: await perfilSocialService.listByUsuario(usuarioId) });
  },

  async create(req, res) {
    const body = PerfilSocialModel.validarCrear(req.body);
    const data = await perfilSocialService.create(body);
    res.status(201).json({ message: "Perfil social creado correctamente.", data });
  },

  async update(req, res) {
    const redSocialId = positiveId(req.params.redSocialId);
    const usuarioId = positiveId(req.params.usuarioId);
    if (!redSocialId || !usuarioId) {
      return res.status(400).json({ message: "Los identificadores deben ser enteros positivos." });
    }
    const body = PerfilSocialModel.validarActualizar(req.body);
    res.json({
      message: "Perfil social actualizado correctamente.",
      data: await perfilSocialService.update(redSocialId, usuarioId, body)
    });
  },

  async remove(req, res) {
    const redSocialId = positiveId(req.params.redSocialId);
    const usuarioId = positiveId(req.params.usuarioId);
    if (!redSocialId || !usuarioId) {
      return res.status(400).json({ message: "Los identificadores deben ser enteros positivos." });
    }
    res.json({
      message: "Perfil social eliminado correctamente.",
      data: await perfilSocialService.remove(redSocialId, usuarioId)
    });
  }
};
