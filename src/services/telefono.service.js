import {
  transaction,
  lockActivePerson,
} from "../repositories/transaction.repository.js";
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
    return transaction(async (tx) => {
      await lockActivePerson(tx, data.usuario_id);
      return telefonoRepository.create(data, tx);
    });
  },

  async update(id, data) {
    const updated = await transaction(async (tx) => {
      const owner = await telefonoRepository.owner(id, tx);
      if (!owner) return null;
      await lockActivePerson(tx, owner);
      return telefonoRepository.update(id, data, tx);
    });
    if (!updated) throw new HttpError(404, "Teléfono no encontrado.");
    return updated;
  },

  async remove(id) {
    const deleted = await telefonoRepository.delete(id);
    if (!deleted) throw new HttpError(404, "Teléfono no encontrado.");
    return deleted;
  },
};
