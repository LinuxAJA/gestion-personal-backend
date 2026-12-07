import { sql } from "../config/database.js";

export async function verifyManagementDatabase() {

    // Verifica acceso de lectura a las tablas existentes.
    // LIMIT 0 evita recuperar registros.

    await sql`
        SELECT id
        FROM personal_management.usuario
        LIMIT 0
    `;

    await sql`
        SELECT id
        FROM personal_management.telefono
        LIMIT 0
    `;

    await sql`
        SELECT id
        FROM personal_management.red_social
        LIMIT 0
    `;

    await sql`
        SELECT usuario_id
        FROM personal_management.perfil_social
        LIMIT 0
    `;

    const [database] = await sql`
        SELECT current_database() AS database
    `;

    return {
        database_name: database.database,
        schema: "personal_management",
        tables_verified: [
            "usuario",
            "telefono",
            "red_social",
            "perfil_social"
        ]
    };
}