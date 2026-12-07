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
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id debe ser un entero positivo." });
    }
    const body = RedSocialModel.validarActualizar(req.body);
    res.json({ message: "Red social actualizada correctamente.", data: await redSocialService.update(id, body) });
  },

  async remove(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id debe ser un entero positivo." });
    }
    res.json({ message: "Red social eliminada correctamente.", data: await redSocialService.remove(id) });
  }
};
