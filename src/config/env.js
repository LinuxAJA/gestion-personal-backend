import "dotenv/config";

const required = ["DATABASE_URL", "JWT_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Falta configurar la variable de entorno ${key}.`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET debe tener al menos 32 caracteres.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT || process.env.LOCAL_PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  corsOrigin: (process.env.CORS_ORIGIN || "").split(",").map(x=>x.trim()).filter(Boolean),
  timeZone: process.env.APP_TIME_ZONE || "America/Bogota",
};

new Intl.DateTimeFormat("en", {timeZone:env.timeZone});
if(env.corsOrigin.includes("*")) throw new Error("CORS_ORIGIN requiere orígenes explícitos.");
