import { HttpError } from "../utils/http-error.js";
import { validateBirthDate } from "../utils/age.js";
export class CommonModel {
    static validarDatos(errores) {
        if (errores.length)
            throw new HttpError(400, "Los datos enviados no son válidos.", errores);
    }
    static validarBody(data) {
        if (!data || typeof data !== "object" || Array.isArray(data))
            throw new HttpError(400, "Se requiere un objeto JSON.");
    }
    static validarTexto(
        valor,
        campo,
        errores,
        obligatorio = true,
        max = Infinity,
    ) {
        if (
            !obligatorio &&
            (valor == null || (typeof valor === "string" && !valor.trim()))
        )
            return null;
        if (typeof valor !== "string" || !valor.trim() || valor.includes("\0")) {
            errores.push(`${campo}: texto válido obligatorio.`);
            return null;
        }
        const text = valor.trim();
        if ([...text].length > max)
            errores.push(`${campo}: máximo ${max} caracteres.`);
        return text;
    }
    static validarId(valor, campo, errores) {
        const id =
            typeof valor === "number" ||
                (typeof valor === "string" && /^[1-9][0-9]*$/.test(valor))
                ? Number(valor)
                : NaN;
        if (!Number.isInteger(id) || id < 1 || id > 2147483647)
            errores.push(`${campo}: identificador entero positivo inválido.`);
        return id;
    }
    static idRuta(valor, campo = "id") {
        const e = [];
        const id = this.validarId(valor, campo, e);
        this.validarDatos(e);
        return id;
    }
    static validarUrl(valor, campo, errores) {
        const url = this.validarTexto(valor, campo, errores, true, 255);
        if (url) {
            try {
                if (!["http:", "https:"].includes(new URL(url).protocol)) throw Error();
            } catch {
                errores.push(`${campo}: URL HTTP(S) inválida.`);
            }
        }
        return url;
    }
    static validarFechaNacimiento(valor, campo, errores) {
        try {
            return validateBirthDate(valor);
        } catch (e) {
            errores.push(`${campo}: ${e.message}`);
            return null;
        }
    }
}
