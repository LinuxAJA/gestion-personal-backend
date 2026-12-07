import { sql } from "../config/database.js";

export const telefonoRepository = {
  async findAll() {
    return sql`
      SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
      FROM personal_management.telefono
      ORDER BY id DESC
    `;
  },

  async findByUsuario(usuarioId) {
    return sql`
      SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
      FROM personal_management.telefono
      WHERE usuario_id = ${usuarioId}
      ORDER BY id DESC
    `;
  },

  async create(data) {
    const rows = await sql`
      INSERT INTO personal_management.telefono (
        numero_telefono, tipo_telefono, usuario_id
      )
      VALUES (${data.numero_telefono}, ${data.tipo_telefono}, ${data.usuario_id})
      RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo
    `;
    return rows[0];
  },

  async update(id, data) {
    const rows = await sql`
      UPDATE personal_management.telefono
      SET numero_telefono = ${data.numero_telefono},
          tipo_telefono = ${data.tipo_telefono}
      WHERE id = ${id}
      RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo
    `;
    return rows[0] ?? null;
  },

  async delete(id) {
    const rows = await sql`
      DELETE FROM personal_management.telefono
      WHERE id = ${id}
      RETURNING id
    `;
    return rows[0] ?? null;
  }
};
