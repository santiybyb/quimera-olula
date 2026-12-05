import { MetaModelo } from "@olula/lib/dominio.js";
import { CopiaTurno, Turno } from "../diseño.js";

export const metaCopiaTurno: MetaModelo<CopiaTurno> = {
    campos: {
        descripcion: { requerido: true },
        empresaId: { requerido: false },
    },
};

/** La copia nace con la misma empresa que el original; la descripción la pone la UI. */
export const copiaTurnoInicial = (turno: Turno, descripcion: string): CopiaTurno => ({
    descripcion,
    empresaId: turno.empresaId,
});
