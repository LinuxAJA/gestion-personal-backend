import { sql } from "../config/database.js";

export const redSocialRepository = {
  async findAll() {
    return sql`
      SELECT id, nombre, url
      FROM personal_management.red_social
      ORDER BY nombre
    `;
  },

  async create(data) {
    const rows = await sql`
      INSERT INTO personal_management.red_social (nombre, url)
      VALUES (${data.nombre}, ${data.url})
      RETURNING id, nombre, url
    `;
    return rows[0];
  },

  async update(id, data) {
    const rows = await sql`
      UPDATE personal_management.red_social
      SET nombre = ${data.nombre}, url = ${data.url}
      WHERE id = ${id}
      RETURNING id, nombre, url
    `;
    return rows[0] ?? null;
  },

  async hasProfiles(id) {
    const rows = await sql`
      SELECT 1
      FROM personal_management.perfil_social
      WHERE red_social_id = ${id}
      LIMIT 1
    `;
    return rows.length > 0;
  },

  async delete(id) {
    const rows = await sql`
      DELETE FROM personal_management.red_social
      WHERE id = ${id}
      RETURNING id
    `;
    return rows[0] ?? null;
  }
};
