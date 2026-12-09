import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { tAuth } from "../i18n/index.ts";
import ApiUrls from "../comun/urls.ts";
import {
    EnvioMail,
    GetMiCuenta,
    GuardarMiCuenta,
    Idioma,
    MiCuenta,
    PatchEnvioMail,
    PatchMiCuenta,
} from "./diseño.ts";
import { envioMailCambiado, envioMailVacio, idiomaDesde, protocoloDesde, tipoAutenticacionDesde } from "./dominio.ts";

export interface EnvioMailApi {
    usuario: string | null;
    servidor: string | null;
    puerto: string | null;
    protocolo: string | null;
    tipo_autenticacion: string | null;
    firma: string | null;
    password_guardada: boolean;
}

export interface MiCuentaApi {
    id: string;
    nombre: string;
    email: string | null;
    idioma: string | null;
    envio_mail?: EnvioMailApi | null;
}

/** Lo único que se manda al guardar: el servidor no cambia nombre ni email por aquí. */
export interface CambiosMiCuentaApi {
    idioma: Idioma;
}

/** Lo que se manda al guardar el envío de correo. Sin `password` = se mantiene la guardada. */
export interface CambiosEnvioMailApi {
    usuario: string | null;
    servidor: string | null;
    puerto: string | null;
    protocolo: string | null;
    tipo_autenticacion: string | null;
    firma: string | null;
    password?: string;
}

const urls = new ApiUrls();
const baseUrl = urls.MI_CUENTA;
const urlEnvioMail = urls.MI_CUENTA_ENVIO_MAIL;

/** Texto vacío o solo espacios = sin valor (null) para el servidor. */
const textoOpcional = (valor: string): string | null => valor.trim() || null;

export const envioMailDesdeApi = (api: EnvioMailApi | null | undefined): EnvioMail =>
    api
        ? {
            usuario: api.usuario ?? "",
            servidor: api.servidor ?? "",
            puerto: api.puerto ?? "",
            protocolo: protocoloDesde(api.protocolo),
            tipoAutenticacion: tipoAutenticacionDesde(api.tipo_autenticacion),
            firma: api.firma ?? "",
            passwordGuardada: !!api.password_guardada,
            password: "",
        }
        : envioMailVacio();

export const miCuentaDesdeApi = (api: MiCuentaApi): MiCuenta => ({
    id: api.id,
    nombre: api.nombre,
    email: api.email,
    idioma: idiomaDesde(api.idioma),
    envioMail: envioMailDesdeApi(api.envio_mail),
});

export const miCuentaAApi = (miCuenta: MiCuenta): CambiosMiCuentaApi => ({
    idioma: miCuenta.idioma,
});

export const envioMailAApi = (envioMail: EnvioMail): CambiosEnvioMailApi => ({
    usuario: textoOpcional(envioMail.usuario),
    servidor: textoOpcional(envioMail.servidor),
    puerto: textoOpcional(envioMail.puerto),
    protocolo: envioMail.protocolo,
    tipo_autenticacion: envioMail.tipoAutenticacion,
    // La firma se guarda tal cual (saltos de línea incluidos); vacía = sin firma.
    firma: envioMail.firma.trim() ? envioMail.firma : null,
    ...(envioMail.password ? { password: envioMail.password } : {}),
});

export const getMiCuenta: GetMiCuenta = async () => {
    const respuesta = await RestAPI.get<{ datos: MiCuentaApi }>(baseUrl);
    return miCuentaDesdeApi(respuesta.datos);
};

export const patchMiCuenta: PatchMiCuenta = async (miCuenta) => {
    await RestAPI.patch(baseUrl, miCuentaAApi(miCuenta), tAuth("miCuenta.errorGuardar"));
};

export const patchEnvioMail: PatchEnvioMail = async (envioMail) => {
    // RestAPI.patch no devuelve el cuerpo tipado: el servidor responde con la cuenta.
    const respuesta = await RestAPI.patch<CambiosEnvioMailApi>(
        urlEnvioMail, envioMailAApi(envioMail), tAuth("miCuenta.envioMail.errorGuardar"),
    ) as unknown as { datos: MiCuentaApi };
    return miCuentaDesdeApi(respuesta.datos);
};

/**
 * Guarda lo que haya cambiado: primero el envío de correo (si lo hay) y luego el
 * idioma, que además pone la interfaz en ese idioma sin recargar. Devuelve la
 * cuenta como queda: la contraseña tecleada vuelve vacía y `passwordGuardada`
 * refleja lo que tiene el servidor.
 */
export const guardarMiCuenta: GuardarMiCuenta = async (miCuenta, anterior) => {
    let resultado: MiCuenta = { ...miCuenta, envioMail: { ...miCuenta.envioMail, password: "" } };
    if (envioMailCambiado(miCuenta.envioMail, anterior.envioMail)) {
        const guardada = await patchEnvioMail(miCuenta.envioMail);
        resultado = { ...resultado, envioMail: guardada.envioMail };
    }
    if (miCuenta.idioma !== anterior.idioma) {
        await patchMiCuenta(miCuenta);
        await cambiarIdioma(miCuenta.idioma);
    }
    return resultado;
};
