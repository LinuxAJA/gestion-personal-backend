import { sql } from "../config/database.js";

export const telefonoRepository = {
  async findAll() {
    return sql`
      SELECT t.id, t.numero_telefono, t.tipo_telefono, t.usuario_id, t.activo
      FROM personal_management.telefono t JOIN personal_management.usuario u ON u.id=t.usuario_id
      WHERE u.estado=1 ORDER BY t.id DESC
    `;
  },

  async findByUsuario(usuarioId) {
    return sql`
      SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
      FROM personal_management.telefono
      WHERE usuario_id = ${usuarioId} AND EXISTS (SELECT 1 FROM personal_management.usuario u WHERE u.id=${usuarioId} AND u.estado=1)
      ORDER BY id DESC
    `;
  },

  async create(data, tx = sql) {
    const rows = await tx`
      INSERT INTO personal_management.telefono (
        numero_telefono, tipo_telefono, usuario_id
      )
      VALUES (${data.numero_telefono}, ${data.tipo_telefono}, ${data.usuario_id})
      RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo
    `;
    return rows[0];
  },

  async update(id, data, tx = sql) {
    const rows = await tx`
      UPDATE personal_management.telefono
      SET numero_telefono = ${data.numero_telefono},
          tipo_telefono = ${data.tipo_telefono},
          activo = COALESCE(${data.activo ?? null}::smallint, activo)
      WHERE id = ${id}
      RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo
    `;
    return rows[0] ?? null;
  },

  async owner(id, tx) {
    const [row] =
      await tx`SELECT usuario_id FROM personal_management.telefono WHERE id=${id}`;
    return row?.usuario_id;
  },

  async delete(id) {
    const rows = await sql`
      DELETE FROM personal_management.telefono
      WHERE id = ${id}
      RETURNING id
    `;
    return rows[0] ?? null;
  },
};
