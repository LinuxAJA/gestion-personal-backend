import { CommonModel } from "./common.model.js";

export class RedSocialModel {
    static validarCrear(data) {
        CommonModel.validarBody(data);
        const errores = [];

        const redSocial = {
            nombre: CommonModel.validarTexto(
                data.nombre,
                "nombre",
                errores, true, 80
            ),

            url: CommonModel.validarUrl(
                data.url,
                "url",
                errores
            )
        };

        CommonModel.validarDatos(errores);

        return redSocial;
    }

    static validarActualizar(data) {
        return this.validarCrear(data);
    }
}
