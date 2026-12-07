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
    await usuarioService.ensureActive(data.usuario_id);
    // La PK compuesta impide duplicados; el middleware traduce 23505 a HTTP 409.
    return perfilSocialRepository.create(data);
  },

  async update(redSocialId, usuarioId, data) {
    const updated = await perfilSocialRepository.update(redSocialId, usuarioId, data);
    if (!updated) throw new HttpError(404, "Perfil social no encontrado.");
    return updated;
  },

  async remove(redSocialId, usuarioId) {
    const deleted = await perfilSocialRepository.delete(redSocialId, usuarioId);
    if (!deleted) throw new HttpError(404, "Perfil social no encontrado.");
    return deleted;
  }
};