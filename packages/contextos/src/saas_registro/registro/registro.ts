import { MetaModelo } from "@olula/lib/dominio.ts";
import { NuevoRegistro } from "../diseño.ts";
import { tRegistro } from "#/saas_registro/i18n/index.ts";

export const LONGITUD_MINIMA_CONTRASEÑA = 8;

export const metaNuevoRegistro: MetaModelo<NuevoRegistro> = {
    campos: {
        nombreEmpresa: { requerido: true },
        nif: { requerido: false },
        nombre: { requerido: true },
        email: {
            requerido: true,
            validacion: (r: NuevoRegistro) =>
                /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email.trim()) || tRegistro("registro.emailNoValido"),
        },
        contraseña: {
            requerido: true,
            validacion: (r: NuevoRegistro) =>
                r.contraseña.length >= LONGITUD_MINIMA_CONTRASEÑA
                || tRegistro("registro.alMenosCaracteres", { n: LONGITUD_MINIMA_CONTRASEÑA }),
        },
        repetirContraseña: {
            requerido: true,
            validacion: (r: NuevoRegistro) =>
                r.repetirContraseña === r.contraseña || tRegistro("registro.contrasenasNoCoinciden"),
        },
    },
};

export const nuevoRegistroInicial = (): NuevoRegistro => ({
    nombreEmpresa: "",
    nif: "",
    nombre: "",
    email: "",
    contraseña: "",
    repetirContraseña: "",
});
