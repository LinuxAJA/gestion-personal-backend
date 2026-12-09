import { CommonModel } from "./common.model.js";

export class PerfilSocialModel {
    static validarCrear(data) {
        CommonModel.validarBody(data);
        const errores = [];

        const perfil = {
            red_social_id: CommonModel.validarId(
                data.red_social_id,
                "red_social_id",
                errores
            ),

            usuario_id: CommonModel.validarId(
                data.usuario_id,
                "usuario_id",
                errores
            ),

            url_perfil: CommonModel.validarUrl(
                data.url_perfil,
                "url_perfil",
                errores
            )
        };

        CommonModel.validarDatos(errores);

        return perfil;
    }

    static validarActualizar(data) {
        CommonModel.validarBody(data);
        const errores = [];
        const url_perfil = CommonModel.validarUrl(data.url_perfil, "url_perfil", errores);
        CommonModel.validarDatos(errores);
        return { url_perfil };
    }
}
