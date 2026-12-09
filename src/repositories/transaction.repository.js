import { sql } from "../config/database.js";
import { HttpError } from "../utils/http-error.js";

export const transaction = (work) => sql.begin(work);

export async function lockActivePerson(tx, id) {
    const [person] =
        await tx`SELECT estado FROM personal_management.usuario WHERE id=${id} FOR UPDATE`;
    if (!person || person.estado !== 1)
        throw new HttpError(404, "La persona no existe o está inactiva.");
}
