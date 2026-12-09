import { usuarioRepository } from "../repositories/usuario.repository.js";
import { calculateAge, validateBirthDate, civilToday } from "../utils/age.js";
import { HttpError } from "../utils/http-error.js";

export const usuarioService = {
  async list() {
    const today = civilToday();
    return (await usuarioRepository.findAllActive()).map((u) => ({
      ...u,
      edad: calculateAge(u.fecha_nacimiento, today),
    }));
  },

  async get(id) {
    const usuario = await usuarioRepository.findActiveById(id);
    if (!usuario) throw new HttpError(404, "Persona no encontrada.");
    return { ...usuario, edad: calculateAge(usuario.fecha_nacimiento) };
  },

  async create(data) {
    const today = civilToday();
    const fecha = validateBirthDate(data.fecha_nacimiento, today);
    return usuarioRepository.create(data, calculateAge(fecha, today));
  },

  async update(id, data) {
    const today = civilToday();
    const fecha = validateBirthDate(data.fecha_nacimiento, today);
    const updated = await usuarioRepository.update(
      id,
      data,
      calculateAge(fecha, today),
    );
    if (!updated) throw new HttpError(404, "Persona activa no encontrada.");
    return { ...updated, edad: calculateAge(fecha, today) };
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
  },
};
