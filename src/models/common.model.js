
import { HttpError } from "../utils/http-error.js";

export class CommonModel {
    static validarDatos(errores) {
        if (errores.length > 0) {
            throw new HttpError(
                400,
                "Los datos enviados no son válidos.",
                errores
            );
        }
    }

    static validarTexto(valor, campo, errores, obligatorio = true) {
        if (valor === undefined || valor === null || valor === "") {
            if (obligatorio) {
                errores.push({
                    campo,
                    mensaje: `El campo ${campo} es obligatorio.`
                });
            }

            return valor ?? null;
        }

        if (typeof valor !== "string" || !valor.trim()) {
            errores.push({
                campo,
                mensaje: `El campo ${campo} debe contener texto válido.`
            });

            return valor;
        }

        return valor.trim();
    }

    static validarId(valor, campo, errores) {
        const id = Number(valor);

        if (!Number.isInteger(id) || id <= 0) {
            errores.push({
                campo,
                mensaje: `El campo ${campo} debe ser un identificador válido.`
            });
        }

        return id;
    }

    static validarUrl(valor, campo, errores) {
        const url = this.validarTexto(valor, campo, errores);

        if (url) {
            try {
                const parsed = new URL(url);

                if (!["http:", "https:"].includes(parsed.protocol)) {
                    throw new Error();
                }
            } catch {
                errores.push({
                    campo,
                    mensaje: `El campo ${campo} debe ser una URL válida.`
                });
            }
        }

        return url;
    }

    static validarFechaNacimiento(valor, campo, errores) {
        const fecha = this.validarTexto(valor, campo, errores);

        if (!fecha) return fecha;

        const formatoValido = /^\d{4}-\d{2}-\d{2}$/.test(fecha);

        if (!formatoValido) {
            errores.push({
                campo,
                mensaje: "La fecha debe tener el formato YYYY-MM-DD."
            });

            return fecha;
        }

        const fechaDate = new Date(`${fecha}T00:00:00.000Z`);

        if (
            Number.isNaN(fechaDate.getTime()) ||
            fechaDate.toISOString().slice(0, 10) !== fecha
        ) {
            errores.push({
                campo,
                mensaje: "La fecha de nacimiento no es válida."
            });

            return fecha;
        }

        const hoy = new Date().toISOString().slice(0, 10);

        if (fecha > hoy) {
            errores.push({
                campo,
                mensaje: "La fecha de nacimiento no puede ser futura."
            });
        }

        return fecha;
    }
}
