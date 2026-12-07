import { telefonoRepository } from "../repositories/telefono.repository.js";
import { usuarioService } from "./usuario.service.js";
import { HttpError } from "../utils/http-error.js";

export const telefonoService = {
  list: () => telefonoRepository.findAll(),

  async listByUsuario(usuarioId) {
    await usuarioService.ensureActive(usuarioId);
    return telefonoRepository.findByUsuario(usuarioId);
  },

  async create(data) {
    await usuarioService.ensureActive(data.usuario_id);
    return telefonoRepository.create(data);
  },

  async update(id, data) {
    const updated = await telefonoRepository.update(id, data);
    if (!updated) throw new HttpError(404, "Teléfono no encontrado.");
    return updated;
  },

  async remove(id) {
    const deleted = await telefonoRepository.delete(id);
    if (!deleted) throw new HttpError(404, "Teléfono no encontrado.");
    return deleted;
  }
};
