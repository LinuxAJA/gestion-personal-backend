import { CommonModel } from "../models/common.model.js";
import { perfilSocialService } from "../services/perfil-social.service.js";
import {PerfilSocialModel} from "../models/perfil-social.model.js";

export const perfilSocialController = {
  async list(req, res) {
    res.json({ data: await perfilSocialService.list() });
  },

  async listByUsuario(req, res) {
    const usuarioId = CommonModel.idRuta(req.params.usuarioId, "usuarioId");
    res.json({ data: await perfilSocialService.listByUsuario(usuarioId) });
  },

  async create(req, res) {
    const body = PerfilSocialModel.validarCrear(req.body);
    const data = await perfilSocialService.create(body);
    res.status(201).json({ message: "Perfil social creado correctamente.", data });
  },

  async update(req, res) {
    const redSocialId = CommonModel.idRuta(req.params.redSocialId, "redSocialId");
    const usuarioId = CommonModel.idRuta(req.params.usuarioId, "usuarioId");
    const body = PerfilSocialModel.validarActualizar(req.body);
    res.json({
      message: "Perfil social actualizado correctamente.",
      data: await perfilSocialService.update(redSocialId, usuarioId, body)
    });
  },

  async remove(req, res) {
    const redSocialId = CommonModel.idRuta(req.params.redSocialId, "redSocialId");
    const usuarioId = CommonModel.idRuta(req.params.usuarioId, "usuarioId");
    res.json({
      message: "Perfil social eliminado correctamente.",
      data: await perfilSocialService.remove(redSocialId, usuarioId)
    });
  }
};
