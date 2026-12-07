import { redSocialRepository } from "../repositories/red-social.repository.js";
import { HttpError } from "../utils/http-error.js";

export const redSocialService = {
  list: () => redSocialRepository.findAll(),

  create: (data) => redSocialRepository.create(data),

  async update(id, data) {
    const updated = await redSocialRepository.update(id, data);
    if (!updated) throw new HttpError(404, "Red social no encontrada.");
    return updated;
  },

  async remove(id) {
    const exists = await redSocialRepository.hasProfiles(id);
    if (exists) {
      throw new HttpError(409, "No se puede eliminar la red social porque tiene perfiles asociados.");
    }
    const deleted = await redSocialRepository.delete(id);
    if (!deleted) throw new HttpError(404, "Red social no encontrada.");
    return deleted;
  }
};
