import { HttpError } from "./http-error.js";
export function civilToday(
  now = new Date(),
  zone = process.env.APP_TIME_ZONE || "America/Bogota",
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get("year").padStart(4, "0")}-${get("month")}-${get("day")}`;
}
export function validateBirthDate(value, today = civilToday()) {
  if (
    typeof value !== "string" ||
    !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ||
    value.startsWith("0000")
  )
    throw new HttpError(400, "Fecha de nacimiento inválida (YYYY-MM-DD).");
  const date = new Date(value + "T00:00:00Z");
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    throw new HttpError(400, "Fecha de nacimiento inválida.");
  if (value > today)
    throw new HttpError(400, "La fecha de nacimiento no puede ser futura.");
  return value;
}
export function calculateAge(value, today = civilToday()) {
  validateBirthDate(value, today);
  return (
    Number(today.slice(0, 4)) -
    Number(value.slice(0, 4)) -
    (today.slice(5) < value.slice(5) ? 1 : 0)
  );
}
