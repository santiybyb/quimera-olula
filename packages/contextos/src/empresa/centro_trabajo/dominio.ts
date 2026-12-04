import { CentroTrabajo } from "./diseño.js";

/** Dirección en una línea para mostrarla; vacía si no hay datos. */
export const direccionResumen = (
    c: Pick<CentroTrabajo, "nombreVia" | "codPostal" | "ciudad" | "provincia">,
): string =>
    [c.nombreVia, [c.codPostal, c.ciudad].filter(Boolean).join(" "), c.provincia]
        .filter((p) => p.trim().length > 0)
        .join(", ");
