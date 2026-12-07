import { HttpError } from "./http-error.js";

export function validateBirthDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(
      400,
      "fecha_nacimiento debe tener el formato YYYY-MM-DD.",
    );
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new HttpError(400, "fecha_nacimiento no es una fecha válida.");
  }

  const today = new Date();
  const todayUTC = new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  if (date > todayUTC) {
    throw new HttpError(400, "La fecha de nacimiento no puede ser futura.");
  }

  return value;
}

export function calculateAge(birthDate) {
  const [year, month, day] = String(birthDate)
    .slice(0, 10)
    .split("-")
    .map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;

  const birthdayHasNotOccurred =
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day);

  if (birthdayHasNotOccurred) age -= 1;
  return age;
}
