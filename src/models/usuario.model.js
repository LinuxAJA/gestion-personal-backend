import { CommonModel } from "./common.model.js";

export class UsuarioModel {
    static validarCrear(data) {
        CommonModel.validarBody(data);
        const errores = [];

        const usuario = {
            primer_nombre: CommonModel.validarTexto(
                data.primer_nombre,
                "primer_nombre",
                errores, true, 60
            ),

            segundo_nombre: CommonModel.validarTexto(
                data.segundo_nombre,
                "segundo_nombre",
                errores,
                false, 60
            ),

            primer_apellido: CommonModel.validarTexto(
                data.primer_apellido,
                "primer_apellido",
                errores, true, 60
            ),

            segundo_apellido: CommonModel.validarTexto(
                data.segundo_apellido,
                "segundo_apellido",
                errores,
                false, 60
            ),

            fecha_nacimiento: CommonModel.validarFechaNacimiento(
                data.fecha_nacimiento,
                "fecha_nacimiento",
                errores
            ),

            ciudad_domicilio: CommonModel.validarTexto(
                data.ciudad_domicilio,
                "ciudad_domicilio",
                errores, true, 100
            )
        };

        CommonModel.validarDatos(errores);

        return usuario;
    }

    static validarActualizar(data) {
        return this.validarCrear(data);
    }
}
