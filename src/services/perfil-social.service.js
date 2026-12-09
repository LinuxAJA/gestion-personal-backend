import {
  transaction,
  lockActivePerson,
} from "../repositories/transaction.repository.js";
import { perfilSocialRepository } from "../repositories/perfil-social.repository.js";
import { usuarioService } from "./usuario.service.js";
import { HttpError } from "../utils/http-error.js";

export const perfilSocialService = {
  list: () => perfilSocialRepository.findAll(),

  async listByUsuario(usuarioId) {
    await usuarioService.ensureActive(usuarioId);
    return perfilSocialRepository.findByUsuario(usuarioId);
  },

  async create(data) {
    return transaction(async (tx) => {
      await lockActivePerson(tx, data.usuario_id);
      return perfilSocialRepository.create(data, tx);
    });
  },

  async update(redSocialId, usuarioId, data) {
    const updated = await transaction(async (tx) => {
      await lockActivePerson(tx, usuarioId);
      return perfilSocialRepository.update(redSocialId, usuarioId, data, tx);
    });
    if (!updated) throw new HttpError(404, "Perfil social no encontrado.");
    return updated;
  },

  async remove(redSocialId, usuarioId) {
    const deleted = await perfilSocialRepository.delete(redSocialId, usuarioId);
    if (!deleted) throw new HttpError(404, "Perfil social no encontrado.");
    return deleted;
  }
};
