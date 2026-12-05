import { checkDatabaseConnection } from "../repositories/database.repository.js";

export async function checkDatabase(req, res) {

    try {

        const schema = process.env.DATABASE_SCHEMA;

        const result = await checkDatabaseConnection(schema);

        if (!result.schema_exists) {
            return res.status(503).json({
                status: "error",
                database: "connected",
                schema: "not_found"
            });
        }

        return res.status(200).json({
            status: "ok",
            database: "connected",
            schema
        });

    } catch (error) {

        console.error("Database health check:", error);

        return res.status(503).json({
            status: "error",
            database: "unavailable"
        });
    }
}