import { sql } from "../config/database.js";

export const usuarioRepository = {
  async findAllActive() {
    return sql`
      SELECT
        id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        fecha_nacimiento,
        EXTRACT(YEAR FROM age(CURRENT_DATE, fecha_nacimiento))::int AS edad,
        ciudad_domicilio, estado
      FROM personal_management.usuario
      WHERE estado = 1
      ORDER BY id DESC
    `;
  },

  async findActiveById(id) {
    const rows = await sql`
      SELECT
        u.id, u.primer_nombre, u.segundo_nombre, u.primer_apellido,
        u.segundo_apellido, u.fecha_nacimiento,
        EXTRACT(YEAR FROM age(CURRENT_DATE, u.fecha_nacimiento))::int AS edad,
        u.ciudad_domicilio, u.estado,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', t.id,
                'numero_telefono', t.numero_telefono,
                'tipo_telefono', t.tipo_telefono,
                'usuario_id', t.usuario_id,
                'activo', t.activo
              ) ORDER BY t.id
            )
            FROM personal_management.telefono t
            WHERE t.usuario_id = u.id
          ),
          '[]'::json
        ) AS telefonos,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'red_social_id', ps.red_social_id,
                'usuario_id', ps.usuario_id,
                'url_perfil', ps.url_perfil,
                'red_social', json_build_object(
                  'id', rs.id,
                  'nombre', rs.nombre,
                  'url', rs.url
                )
              ) ORDER BY rs.nombre
            )
            FROM personal_management.perfil_social ps
            JOIN personal_management.red_social rs
              ON rs.id = ps.red_social_id
            WHERE ps.usuario_id = u.id
          ),
          '[]'::json
        ) AS perfiles_sociales
      FROM personal_management.usuario u
      WHERE u.id = ${id} AND u.estado = 1
      LIMIT 1
    `;
    return rows[0] ?? null;
  },

  async create(data, age) {
    const rows = await sql`
      INSERT INTO personal_management.usuario (
        primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        fecha_nacimiento, edad, ciudad_domicilio
      )
      VALUES (
        ${data.primer_nombre},
        ${data.segundo_nombre ?? null},
        ${data.primer_apellido},
        ${data.segundo_apellido ?? null},
        ${data.fecha_nacimiento},
        ${age},
        ${data.ciudad_domicilio}
      )
      RETURNING
        id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        fecha_nacimiento, edad, ciudad_domicilio, estado
    `;
    return rows[0];
  },

  async update(id, data, age) {
    const rows = await sql`
      UPDATE personal_management.usuario
      SET
        primer_nombre = ${data.primer_nombre},
        segundo_nombre = ${data.segundo_nombre ?? null},
        primer_apellido = ${data.primer_apellido},
        segundo_apellido = ${data.segundo_apellido ?? null},
        fecha_nacimiento = ${data.fecha_nacimiento},
        edad = ${age},
        ciudad_domicilio = ${data.ciudad_domicilio}
      WHERE id = ${id} AND estado = 1
      RETURNING
        id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        fecha_nacimiento,
        EXTRACT(YEAR FROM age(CURRENT_DATE, fecha_nacimiento))::int AS edad,
        ciudad_domicilio, estado
    `;
    return rows[0] ?? null;
  },

  async softDelete(id) {
    const rows = await sql`
      UPDATE personal_management.usuario
      SET estado = 0
      WHERE id = ${id} AND estado = 1
      RETURNING id, estado
    `;
    return rows[0] ?? null;
  },

  async existsActive(id) {
    const rows = await sql`
      SELECT 1
      FROM personal_management.usuario
      WHERE id = ${id} AND estado = 1
      LIMIT 1
    `;
    return rows.length > 0;
  }
};
