import { CommonModel } from "./common.model.js";

const TIPOS_TELEFONO = [
    "Celular",
    "Fijo",
    "Trabajo",
    "Otro"
];

export class TelefonoModel {
    static validar(data, crear) {
        CommonModel.validarBody(data);
        const e = [];
        const result = {
            numero_telefono: CommonModel.validarTexto(
                data.numero_telefono,
                "numero_telefono",
                e,
                true,
                30,
            ),
            tipo_telefono: CommonModel.validarTexto(
                data.tipo_telefono,
                "tipo_telefono",
                e,
                true,
                20,
            ),
        };
        if (!TIPOS_TELEFONO.includes(result.tipo_telefono))
            e.push("tipo_telefono: tipo no permitido.");
        if (crear)
            result.usuario_id = CommonModel.validarId(
                data.usuario_id,
                "usuario_id",
                e,
            );
        else if (Object.hasOwn(data, "activo")) {
            if (![0, 1].includes(data.activo))
                e.push("activo: debe ser entero 0 o 1.");
            else result.activo = data.activo;
        }
        CommonModel.validarDatos(e);
        return result;
    }
    static validarCrear(data) {
        return this.validar(data, true);
    }
    static validarActualizar(data) {
        return this.validar(data, false);
    }
}
