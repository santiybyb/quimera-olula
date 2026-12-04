import { Landing } from "#/saas_registro/landing/Landing.tsx";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";

/**
 * Entrada del prerender (scripts/prerender.mjs): la landing pintada a HTML en el build, para que
 * `/` llegue con todo el contenido aunque no se ejecute JavaScript (buscadores, previsualizaciones).
 * Los planes se cargan en el navegador: aquí sale su estado de carga.
 */
export const renderLanding = (): string =>
    renderToString(
        <StrictMode>
            <StaticRouter location="/">
                <Landing />
            </StaticRouter>
        </StrictMode>,
    );
