import { MetaModelo } from "@olula/lib/dominio.ts";
import { idCatalogoValido, mensajeIdCatalogo } from "../../comun/dominio.js";
import { NuevoPlan } from "../diseño.js";
import { tSaas } from "../../i18n/index.ts";

const stringNoVacio = (v: string) => v.trim().length > 0;

export const nuevoPlanVacio: NuevoPlan = { id: "", nombre: "" };

/** `existentes`: ids ya en uso (el PUT sustituiría el plan sin avisar). */
export const metaNuevoPlan = (existentes: string[]): MetaModelo<NuevoPlan> => ({
    campos: {
        id: {
            requerido: true,
            validacion: (m) =>
                !idCatalogoValido(m.id) ? mensajeIdCatalogo()
                    : existentes.includes(m.id) ? tSaas("plan.planExiste")
                        : true,
        },
        nombre: { requerido: true, validacion: (m) => stringNoVacio(m.nombre) },
    },
});
