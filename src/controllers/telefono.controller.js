import { telefonoService } from "../services/telefono.service.js";
import { TelefonoModel } from "../models/telefono.model.js";

export const telefonoController = {
  async list(req, res) {
    res.json({ data: await telefonoService.list() });
  },

  async listByUsuario(req, res) {
    const usuarioId = Number(req.params.usuarioId);
    if (!Number.isInteger(usuarioId) || usuarioId < 1) {
      return res.status(400).json({ message: "usuarioId debe ser un entero positivo." });
    }
    res.json({ data: await telefonoService.listByUsuario(usuarioId) });
  },

  async create(req, res) {
    const body = TelefonoModel.validarCrear(req.body);
    const data = await telefonoService.create(body);
    res.status(201).json({ message: "Teléfono creado correctamente.", data });
  },

  async update(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id debe ser un entero positivo." });
    }
    const body = TelefonoModel.validarActualizar(req.body);
    res.json({ message: "Teléfono actualizado correctamente.", data: await telefonoService.update(id, body) });
  },

  async remove(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "id debe ser un entero positivo." });
    }
    res.json({ message: "Teléfono eliminado correctamente.", data: await telefonoService.remove(id) });
  }
};
