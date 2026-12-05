import { olvidarAvatares } from '../avatar/useAvatares.ts';
import { login as loginAPI, logout as logoutAPI, permisosGrupo, refrescarToken as refrescarTokenAPI, tokenAcceso, tokenRefresco, whoAmI, whoAmIStorage } from './infraestructura.ts';

export const login = async (id: string, contraseña: string) => {
    return loginAPI(id, contraseña).then((datosLogin) => {
        tokenAcceso.actualizar(datosLogin.tokenAcceso);
        tokenRefresco.actualizar(datosLogin.tokenRefresco);
    });
}

const MENSAJE_LOGIN_GENERICO = "No se ha podido iniciar sesión.";

/**
 * Texto que se enseña al fallar el login. El error de RestAPI trae en `descripcion`
 * el cuerpo de la respuesta: texto plano del servidor o JSON (`detail`, `mensaje`…).
 * Sin respuesta (servidor caído, sin red) fetch lanza un TypeError.
 */
export const mensajeErrorLogin = (error: unknown): string => {
    if (error instanceof TypeError) return "No se puede conectar con el servidor.";
    const descripcion = (error as { descripcion?: unknown } | null)?.descripcion;
    if (typeof descripcion !== "string" || !descripcion.trim()) return MENSAJE_LOGIN_GENERICO;
    try {
        const json = JSON.parse(descripcion) as Record<string, unknown>;
        const texto = [json.detail, json.mensaje, json.message, json.descripcion]
            .find((v) => typeof v === "string" && v.trim());
        return (texto as string | undefined)?.trim() ?? MENSAJE_LOGIN_GENERICO;
    } catch {
        return descripcion.trim();
    }
};

export const logout = async () => {
    const token = tokenRefresco.obtener();
    if (!token) return;

    return logoutAPI(token).then(() => {
        tokenAcceso.eliminar();
        tokenRefresco.eliminar();
        permisosGrupo.eliminar();
        olvidarAvatares();
    });
}

export const comprobarToken = async () => {
    const validez = tokenAcceso.validez();

    if (validez > 3) return Promise.resolve();

    return refrescarToken();
}

/** Borra la sesión guardada en el navegador (tokens y whoami) sin llamar a la API. */
export const olvidarSesion = () => {
    tokenAcceso.eliminar();
    tokenRefresco.eliminar();
    whoAmIStorage.eliminar();
};

export const refrescarToken = async () => {
    const token = tokenRefresco.obtener();
    if (!token) {
        olvidarSesion();
        return Promise.reject();
    }

    // Si no se puede refrescar, la sesión guardada ya no vale: se olvida para que la
    // app no la siga dando por iniciada (menú, cabecera…) con un whoami caducado.
    const datosRefresco = await refrescarTokenAPI(token).catch((e) => {
        olvidarSesion();
        throw e;
    });
    tokenAcceso.actualizar(datosRefresco.tokenAcceso);
    whoAmIStorage.actualizar(await whoAmI());
}
