import postgres from "postgres";
import { env } from "./env.js";

export const sql = postgres(env.databaseUrl, {
  ssl: "require",
  connection: { TimeZone: env.timeZone },
  max: 3,
  idle_timeout: 20,
  connect_timeout: 10,
  onnotice: () => {},
});
