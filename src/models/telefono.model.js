
import { CommonModel } from "./common.model.js";

const TIPOS_TELEFONO = [
    "Celular",
    "Fijo",
    "Trabajo",
    "Otro"
];

export class TelefonoModel {
    static validarCrear(data) {
        const errores = [];

        const telefono = {
            numero_telefono: CommonModel.validarTexto(
                data.numero_telefono,
                "numero_telefono",
                errores
            ),

            tipo_telefono: CommonModel.validarTexto(
                data.tipo_telefono,
                "tipo_telefono",
                errores
            ),

            usuario_id: CommonModel.validarId(
                data.usuario_id,
                "usuario_id",
                errores
            )
        };

        if (
            telefono.numero_telefono &&
            telefono.numero_telefono.length > 32
        ) {
            errores.push({
                campo: "numero_telefono",
                mensaje: "El número no puede superar los 32 caracteres."
            });
        }

        if (
            telefono.tipo_telefono &&
            !TIPOS_TELEFONO.includes(telefono.tipo_telefono)
        ) {
            errores.push({
                campo: "tipo_telefono",
                mensaje: "El tipo de teléfono no está permitido."
            });
        }

        CommonModel.validarDatos(errores);

        return telefono;
    }

    static validarActualizar(data) {
        return this.validarCrear(data);
    }
}
