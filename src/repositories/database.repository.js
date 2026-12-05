import { sql } from '../config/database.js';

export async function checkDatabaseConnection(schema) {
    const result = await sql `
        SELECT
            current_database() AS database,
            EXISTS (
                SELECT 1
                FROM information_schema.schemata
                WHERE schema_name = ${schema}
            ) AS schema_exists
    `;

    return result[0];
}