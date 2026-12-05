import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { ejecutarListaProcesos, MetaModelo } from "@olula/lib/dominio.ts";
import { Turno } from "../diseño.js";
import { getTurno, patchTurno } from "../infraestructura.js";
import { ContextoDetalleTurno, EstadoDetalleTurno } from "./diseño.js";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleTurno, ContextoDetalleTurno>;

const pipeTurno = ejecutarListaProcesos<EstadoDetalleTurno, ContextoDetalleTurno>;

/**
 * Metadatos del formulario. Solo la descripción se edita con el auto-guardado;
 * las franjas se envían completas desde el editor semanal.
 */
export const metaTurno: MetaModelo<Turno> = {
    campos: {
        descripcion: { requerido: true },
    },
};

export const turnoInicial = (): Turno => ({
    id: '',
    descripcion: '',
    empresaId: '',
    minutosSemana: 0,
    franjas: [],
});

export const contextoDetalleTurnoInicial: ContextoDetalleTurno = {
    estado: 'INICIAL',
    turno: turnoInicial(),
};

/**
 * Refresca el turno (cabecera, minutos de la semana y franjas) y avisa al maestro.
 */
export const refrescarTurno: ProcesarDetalle = async (contexto) => {
    const turno = await getTurno(contexto.turno.id);
    return [
        { ...contexto, turno },
        [["turno_cambiado", turno]],
    ];
};

/**
 * Guarda la descripción (se llama desde el auto-guardado de useModelo).
 */
export const guardarTurno = async (
    contexto: ContextoDetalleTurno,
    turno: Turno,
): Promise<void> => {
    if (turno.descripcion !== contexto.turno.descripcion) {
        await patchTurno(turno.id, { descripcion: turno.descripcion });
    }
};

export const cargarTurno: (_: string) => ProcesarDetalle =
    (idTurno) => async (contexto) => {
        const turno = await getTurno(idTurno);
        return pipeTurno(contexto, [
            async (ctx) => ({ ...ctx, turno }),
            'ABIERTO',
        ]);
    };

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const idTurno = payload as string;
    if (idTurno) {
        return cargarTurno(idTurno)(contexto);
    }
    return { ...contexto, estado: 'INICIAL', turno: turnoInicial() };
};
