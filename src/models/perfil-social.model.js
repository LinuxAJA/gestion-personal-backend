
import { CommonModel } from "./common.model.js";

export class PerfilSocialModel {
    static validarCrear(data) {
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
        return this.validarCrear(data);
    }
}
