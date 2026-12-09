import { sql } from "../config/database.js";

export const perfilSocialRepository = {
  async findAll() {
    return sql`
      SELECT
        ps.red_social_id, ps.usuario_id, ps.url_perfil,
        rs.nombre AS red_social_nombre, rs.url AS red_social_url
      FROM personal_management.perfil_social ps
      JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      JOIN personal_management.usuario u ON u.id = ps.usuario_id
      WHERE u.estado = 1
      ORDER BY ps.usuario_id, rs.nombre
    `;
  },

  async findByUsuario(usuarioId) {
    return sql`
      SELECT
        ps.red_social_id, ps.usuario_id, ps.url_perfil,
        rs.nombre AS red_social_nombre, rs.url AS red_social_url
      FROM personal_management.perfil_social ps
      JOIN personal_management.red_social rs ON rs.id = ps.red_social_id
      JOIN personal_management.usuario u ON u.id = ps.usuario_id
      WHERE ps.usuario_id = ${usuarioId} AND u.estado = 1
      ORDER BY rs.nombre
    `;
  },

  async create(data, tx=sql) {
    const rows = await tx`
      INSERT INTO personal_management.perfil_social (
        red_social_id, usuario_id, url_perfil
      )
      VALUES (${data.red_social_id}, ${data.usuario_id}, ${data.url_perfil})
      RETURNING red_social_id, usuario_id, url_perfil
    `;
    return rows[0];
  },

  async update(redSocialId, usuarioId, data, tx=sql) {
    const rows = await tx`
      UPDATE personal_management.perfil_social
      SET url_perfil = ${data.url_perfil}
      WHERE red_social_id = ${redSocialId}
        AND usuario_id = ${usuarioId}
      RETURNING red_social_id, usuario_id, url_perfil
    `;
    return rows[0] ?? null;
  },

  async delete(redSocialId, usuarioId) {
    const rows = await sql`
      DELETE FROM personal_management.perfil_social
      WHERE red_social_id = ${redSocialId}
        AND usuario_id = ${usuarioId}
      RETURNING red_social_id, usuario_id
    `;
    return rows[0] ?? null;
  },
};
