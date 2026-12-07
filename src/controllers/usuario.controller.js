import { usuarioService } from "../services/usuario.service.js";
import { UsuarioModel } from "../models/usuario.model.js";

export const usuarioController = {
  async list(req, res) {
    res.json({ data: await usuarioService.list() });
  },

  async get(req, res) {
    res.json({ data: await usuarioService.get(Number(req.params.id)) });
  },

  async create(req, res) {
    const body = UsuarioModel.validarCrear(req.body);
    const data = await usuarioService.create(body);
    res.status(201).json({ message: "Persona creada correctamente.", data });
  },

  async update(req, res) {
    const body = UsuarioModel.validarActualizar(req.body);
    const data = await usuarioService.update(Number(req.params.id), body);
    res.json({ message: "Persona actualizada correctamente.", data });
  },

  async remove(req, res) {
    const data = await usuarioService.remove(Number(req.params.id));
    res.json({ message: "Persona desactivada correctamente.", data });
  }
};
