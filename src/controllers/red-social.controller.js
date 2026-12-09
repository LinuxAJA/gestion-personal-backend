import { CommonModel } from "../models/common.model.js";
import { redSocialService } from "../services/red-social.service.js";
import { RedSocialModel } from "../models/red-social.model.js";

export const redSocialController = {
  async list(req, res) {
    res.json({ data: await redSocialService.list() });
  },

  async create(req, res) {
    const body = RedSocialModel.validarCrear(req.body);
    res.status(201).json({ message: "Red social creada correctamente.", data: await redSocialService.create(body) });
  },

  async update(req, res) {
    const id = CommonModel.idRuta(req.params.id, "id");
    const body = RedSocialModel.validarActualizar(req.body);
    res.json({ message: "Red social actualizada correctamente.", data: await redSocialService.update(id, body) });
  },

  async remove(req, res) {
    const id = CommonModel.idRuta(req.params.id, "id");
    res.json({ message: "Red social eliminada correctamente.", data: await redSocialService.remove(id) });
  }
};
