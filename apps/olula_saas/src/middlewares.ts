import { authMiddleware } from "#/auth/middlewares.ts";
import { RUTAS_PUBLICAS_REGISTRO } from "#/saas_registro/router_factory.ts";
import { muestraLandingSinSesion } from "#/saas_registro/landing/dominio.ts";
import { moduloBloqueadoEnUrl } from "@olula/lib/dominio.ts";
import { createContext, MiddlewareFunction, redirect } from "react-router";

/** Lo marca el middleware cuando se entra en la raíz sin sesión: la raíz pinta la landing. */
export const contextoSinSesion = createContext<boolean>(false);

/**
 * El de auth, dejando pasar sin sesión las páginas públicas del registro; la raíz sin sesión
 * muestra la landing en lugar de ir al login. Una URL
 * de un módulo no contratado (escrita a mano o de un marcador) vuelve al inicio:
 * el menú ya no la ofrece y la API la rechazaría con 403.
 */
export const authMiddlewareSaas: MiddlewareFunction = async (args, next) => {
    const ruta = new URL(args.request.url).pathname;
    if (RUTAS_PUBLICAS_REGISTRO.includes(ruta)) return await next();
    if (moduloBloqueadoEnUrl(ruta)) throw redirect("/");
    try {
        return await authMiddleware(args, next);
    } catch (e) {
        if (e instanceof Response && muestraLandingSinSesion(ruta, e.headers.get("Location") ?? "")) {
            args.context.set(contextoSinSesion, true);
            return await next();
        }
        throw e;
    }
};
