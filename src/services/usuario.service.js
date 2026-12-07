
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { calculateAge, validateBirthDate } from "../utils/age.js";
import { HttpError } from "../utils/http-error.js";

export const usuarioService = {
  list() {
    return usuarioRepository.findAllActive();
  },

  async get(id) {
    const usuario = await usuarioRepository.findActiveById(id);
    if (!usuario) throw new HttpError(404, "Persona no encontrada.");
    return usuario;
  },

  async create(data) {
    const fecha = validateBirthDate(data.fecha_nacimiento);
    return usuarioRepository.create(data, calculateAge(fecha));
  },

  async update(id, data) {
    const fecha = validateBirthDate(data.fecha_nacimiento);
    const updated = await usuarioRepository.update(id, data, calculateAge(fecha));
    if (!updated) throw new HttpError(404, "Persona activa no encontrada.");
    return updated;
  },

  async remove(id) {
    const deleted = await usuarioRepository.softDelete(id);
    if (!deleted) throw new HttpError(404, "Persona activa no encontrada.");
    return deleted;
  },

  async ensureActive(id) {
    if (!(await usuarioRepository.existsActive(id))) {
      throw new HttpError(404, "La persona no existe o está inactiva.");
    }
  }
};
