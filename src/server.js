import app from "./app.js";
import { env } from "./config/env.js";
import { sql } from "./config/database.js";

const server = app.listen(env.port, "0.0.0.0", () => {
  console.log(`personal-gestion escuchando en el puerto ${env.port}`);
});

async function shutdown(signal) {
  console.log(`Señal ${signal} recibida. Cerrando servidor...`);
  server.close(async () => {
    try {
      await sql.end({ timeout: 5 });
      process.exit(0);
    } catch (error) {
      console.error("Error cerrando PostgreSQL:", error.message);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
