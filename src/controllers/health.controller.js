import { sql } from "../config/database.js";

export const healthController = {
  basic(req, res) {
    res.status(200).json({
      status: "ok",
      service: "gestion-personal",
      timestamp: new Date().toISOString()
    });
  },

  async database(req, res) {
    try {
      await sql`SELECT id FROM personal_management.usuario LIMIT 0`;
      await sql`SELECT id FROM personal_management.telefono LIMIT 0`;
      await sql`SELECT id FROM personal_management.red_social LIMIT 0`;
      await sql`SELECT usuario_id FROM personal_management.perfil_social LIMIT 0`;
      const [database] = await sql`SELECT current_database() AS database`;
      res.status(200).json({
        status: "ok",
        database_name: database.database,
        schema: "personal_management",
        tables_verified: ["usuario", "telefono", "red_social", "perfil_social"]
      });
    } catch (error) {
      console.error("Fallo la comprobación de PostgreSQL:", error.code || error.message);
      res.status(503).json({
        status: "error",
        schema: "personal_management",
        message: "No fue posible verificar el acceso a la base de datos."
      });
    }
  }
};
