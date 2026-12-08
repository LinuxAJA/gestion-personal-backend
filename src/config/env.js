import "dotenv/config";

export function loadEnv(source = process.env) {
  const production = source.NODE_ENV === "production";
  const jwtSecret = source.JWT_SECRET;
  if (typeof jwtSecret !== "string" || jwtSecret.length < 32) {
    throw new Error(
      "JWT_SECRET requiere al menos 32 caracteres; debe coincidir con autenticación.",
    );
  }
  const url = new URL(source.GESTION_SERVICE_URL || "");
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    !(
      url.protocol === "https:" ||
      (!production && loopback && url.protocol === "http:")
    ) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error(
      "GESTION_SERVICE_URL debe ser el origen HTTPS de gestión (HTTP solo loopback local).",
    );
  }
  const port = Number(source.PORT || source.LOCAL_PORT || 3002);
  const timeoutMs = Number(source.GESTION_SERVICE_TIMEOUT_MS || 90000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Puerto inválido.");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647)
    throw new Error("Timeout inválido.");
  const timeZone = source.REPORT_TIME_ZONE || "America/Bogota";
  new Intl.DateTimeFormat("es-CO", { timeZone });
  const origins = (source.CORS_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const origin of origins) {
    const parsed = new URL(origin);
    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      origin !== parsed.origin
    ) {
      throw new Error(
        "CORS_ORIGIN requiere orígenes HTTP/HTTPS exactos, sin rutas ni comodines.",
      );
    }
  }
  return Object.freeze({
    production,
    port,
    jwtSecret,
    gestionUrl: url.origin,
    timeoutMs,
    timeZone,
    origins: Object.freeze(origins),
  });
}
