import { MetaModelo } from "@olula/lib/dominio.js";
import { NuevoModelo347 } from "../diseño.ts";

export const metaNuevoModelo347: MetaModelo<NuevoModelo347> = {
    campos: {
        ejercicioId: { requerido: true, maximo: 4 },
        empresaId: { requerido: false, tipo: "selector" },
        nif: { requerido: true, maximo: 9 },
        nombre: { requerido: true, maximo: 40 },
        telefono: { requerido: false, maximo: 9 },
        contacto: { requerido: false, maximo: 40 },
        justificante: { requerido: false, maximo: 13 },
        origen: { requerido: true, tipo: "selector" },
        serieId: { requerido: false },
    },
};
