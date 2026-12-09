import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { ejecutarListaProcesos, MetaModelo } from "@olula/lib/dominio.ts";
import { CambiosCentroTrabajo, CentroTrabajo } from "../diseño.js";
import { getCentroTrabajo, patchCentroTrabajo } from "../infraestructura.js";
import { ContextoDetalleCentroTrabajo, EstadoDetalleCentroTrabajo } from "./diseño.js";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleCentroTrabajo, ContextoDetalleCentroTrabajo>;

const pipeCentroTrabajo = ejecutarListaProcesos<EstadoDetalleCentroTrabajo, ContextoDetalleCentroTrabajo>;

/**
 * Metadatos del formulario. La empresa no se cambia; la dirección se edita en un modal.
 */
export const metaCentroTrabajo: MetaModelo<CentroTrabajo> = {
    campos: {
        descripcion: { requerido: true },
        calendarioId: { requerido: false },
    },
};

export const centroTrabajoInicial = (): CentroTrabajo => ({
    id: '',
    descripcion: '',
    empresaId: '',
    empresaNombre: '',
    calendarioId: '',
    calendarioDescripcion: '',
    calendarioEfectivoId: '',

    nombreVia: '',
    codPostal: '',
    ciudad: '',
    provinciaId: '',
    provincia: '',
    paisId: '',
});

export const contextoDetalleCentroTrabajoInicial: ContextoDetalleCentroTrabajo = {
    estado: 'INICIAL',
    centroTrabajo: centroTrabajoInicial(),
};

/**
 * Refresca el centro (incluido el calendario efectivo) y avisa al maestro.
 */
export const refrescarCentroTrabajo: ProcesarDetalle = async (contexto) => {
    const centroTrabajo = await getCentroTrabajo(contexto.centroTrabajo.id);
    return [
        { ...contexto, centroTrabajo },
        [["centro_trabajo_cambiado", centroTrabajo]],
    ];
};

/**
 * Guarda solo lo que cambió (se llama desde el auto-guardado de useModelo).
 */
export const guardarCentroTrabajo = async (
    contexto: ContextoDetalleCentroTrabajo,
    centroTrabajo: CentroTrabajo,
): Promise<void> => {
    const cambios: CambiosCentroTrabajo = {};
    if (centroTrabajo.descripcion !== contexto.centroTrabajo.descripcion) {
        cambios.descripcion = centroTrabajo.descripcion;
    }
    if (centroTrabajo.calendarioId !== contexto.centroTrabajo.calendarioId) {
        cambios.calendarioId = centroTrabajo.calendarioId;
    }
    if (Object.keys(cambios).length > 0) {
        await patchCentroTrabajo(centroTrabajo.id, cambios);
    }
};

export const cargarCentroTrabajo: (_: string) => ProcesarDetalle =
    (idCentro) => async (contexto) => {
        const centroTrabajo = await getCentroTrabajo(idCentro);
        return pipeCentroTrabajo(contexto, [
            async (ctx) => ({ ...ctx, centroTrabajo }),
            'ABIERTO',
        ]);
    };

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const idCentro = payload as string;
    if (idCentro) {
        return cargarCentroTrabajo(idCentro)(contexto);
    }
    return { ...contexto, estado: 'INICIAL', centroTrabajo: centroTrabajoInicial() };
};
