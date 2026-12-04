import { useTimerRefresco } from "#/auth/useTimerRefresco.ts";
import { Landing } from "#/saas_registro/landing/Landing.tsx";
import { RUTA_LANDING } from "#/saas_registro/landing/dominio.ts";
import { RUTAS_PUBLICAS_REGISTRO, rutasRegistroSaas } from "#/saas_registro/router_factory.ts";
import { registrarAccionesErrorSuscripcion } from "#/saas_suscripcion/acciones_error.ts";
import { RouterFactorySaasSuscripcion } from "#/saas_suscripcion/router_factory.ts";
import { InicioOlula, Vista } from "@olula/componentes/index.ts";
import { FactoryObj, FactoryProvider } from "@olula/lib/factory_ctx.tsx";
import { crearMenu, MenuContextFactory } from "@olula/lib/menu.ts";
import { crearRouter } from "@olula/lib/router.ts";
import { crearWidgets, WidgetContextFactory } from "@olula/lib/widgets.ts";
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouteObject, RouterProvider, useLoaderData } from "react-router";
import { router } from "../../olula/src/router_factory.ts";
import { FactoryOlulaSaas } from "./factory.ts";
import { authMiddlewareSaas, contextoSinSesion } from "./middlewares.ts";
import { usePersonalizacionTenant } from "./personalizacion.ts";

// Errores de límites del plan (409/402/403): enlace a la suscripción junto al mensaje.
registrarAccionesErrorSuscripcion();

const rutasSaas = crearRouter({
    SaasSuscripcion: RouterFactorySaasSuscripcion,
} as unknown as Record<string, { router: RouteObject }>);

/**
 * Olula SaaS: el mismo ERP que apps/olula contra la API multi-empresa
 * (olula_servidor apps/olula_saas), más el registro público. Los módulos no
 * contratados se ocultan solos: whoami trae `saas.modulos_bloqueados` y `puede()`
 * los deniega (menú, pantallas y botones).
 */
const contenedor = document.getElementById("root")!;

/**
 * HTML de la landing prerenderizada en el build (scripts/prerender.mjs). Se sigue mostrando
 * mientras el router comprueba la sesión, para que `/` no parpadee en blanco; con una sesión
 * guardada no se enseña, porque lo que va a salir es el ERP.
 */
const htmlPrerender = contenedor.innerHTML;
const haySesionGuardada = () => {
    try {
        return !!(localStorage.getItem("token-acceso") || localStorage.getItem("token-refresco"));
    } catch {
        return false;
    }
};
// eslint-disable-next-line react-refresh/only-export-components
const FallbackRaiz = () =>
    htmlPrerender && window.location.pathname === RUTA_LANDING && !haySesionGuardada()
        ? <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: htmlPrerender }} />
        : null;

const esLandingSinSesion = window.location.pathname === RUTA_LANDING && !haySesionGuardada();

const root = createRoot(contenedor);

/** Solo la landing se indexa: el login y las pantallas del ERP llevan noindex. */
const marcarIndexable = (indexable: boolean) =>
    document.querySelector('meta[name="robots"]')?.setAttribute("content", indexable ? "index, follow" : "noindex, nofollow");

/** Raíz: sin sesión, la landing pública; con sesión, el ERP. */
// eslint-disable-next-line react-refresh/only-export-components
const Raiz = () => {
    const { sinSesion } = useLoaderData() as { sinSesion: boolean };
    useEffect(() => marcarIndexable(sinSesion), [sinSesion]);
    return sinSesion ? <Landing /> : <Vista />;
};

const rutas = createBrowserRouter([
    ...rutasRegistroSaas,
    {
        path: "/",
        middleware: [authMiddlewareSaas],
        loader: ({ context }) => ({ sinSesion: context.get(contextoSinSesion) }),
        HydrateFallback: FallbackRaiz,
        Component: Raiz,
        children: [...(router as RouteObject[]), ...rutasSaas],
    },
]);

// eslint-disable-next-line react-refresh/only-export-components
const App = () => {
    // La raíz es pública cuando no hay sesión (landing): el refresco no debe mandar de ahí al login.
    useTimerRefresco({ rutasPublicas: [RUTA_LANDING, ...RUTAS_PUBLICAS_REGISTRO] });
    usePersonalizacionTenant();

    useEffect(() => {
        const factory = new FactoryOlulaSaas();
        FactoryObj.setMenu(crearMenu(factory as unknown as Record<string, MenuContextFactory>));
        FactoryObj.setWidgets(crearWidgets(factory as unknown as Record<string, WidgetContextFactory>));
        FactoryObj.setApp(factory as unknown as Record<string, Record<string, unknown>>);
    }, []);

    return (
        <>
            <RouterProvider router={rutas} />
            {/* La intro tapa 4 s la página: no en la landing, que ya llega pintada. */}
            {!esLandingSinSesion && <InicioOlula />}
        </>
    );
};

root.render(
    <FactoryProvider>
        <App />
    </FactoryProvider>
);
