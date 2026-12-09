import { CommonModel } from "../models/common.model.js";
import { telefonoService } from "../services/telefono.service.js";
import { TelefonoModel } from "../models/telefono.model.js";

export const telefonoController = {
  async list(req, res) {
    res.json({ data: await telefonoService.list() });
  },

  async listByUsuario(req, res) {
    const usuarioId = CommonModel.idRuta(req.params.usuarioId, "usuarioId");
    res.json({ data: await telefonoService.listByUsuario(usuarioId) });
  },

  async create(req, res) {
    const body = TelefonoModel.validarCrear(req.body);
    const data = await telefonoService.create(body);
    res.status(201).json({ message: "Teléfono creado correctamente.", data });
  },

  async update(req, res) {
    const id = CommonModel.idRuta(req.params.id, "id");
    const body = TelefonoModel.validarActualizar(req.body);
    res.json({ message: "Teléfono actualizado correctamente.", data: await telefonoService.update(id, body) });
  },

  async remove(req, res) {
    const id = CommonModel.idRuta(req.params.id, "id");
    res.json({ message: "Teléfono eliminado correctamente.", data: await telefonoService.remove(id) });
  }
};
