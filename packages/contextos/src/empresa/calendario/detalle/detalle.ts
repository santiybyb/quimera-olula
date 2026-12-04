import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { criteriaDefecto, ejecutarListaProcesos } from "@olula/lib/dominio.ts";
import {
    accionesListaEntidades,
    listaEntidadesInicial,
    ProcesarListaEntidades,
} from "@olula/lib/ListaEntidades.js";
import { CabeceraCalendario, CalendarioConDias, DiaCalendario } from "../diseño.js";
import { accionAlPulsarDia, anioDeFecha, itemDe, nuevoDiaDesde, nuevoDiaVacio } from "../dominio.js";
import { getCalendario, getTurnosCalendario, patchCalendario } from "../infraestructura.js";
import { ContextoDetalleCalendario, EstadoDetalleCalendario } from "./diseño.js";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleCalendario, ContextoDetalleCalendario>;

const pipeCalendario = ejecutarListaProcesos<EstadoDetalleCalendario, ContextoDetalleCalendario>;

const conDias = (fn: ProcesarListaEntidades<DiaCalendario>) =>
    (ctx: ContextoDetalleCalendario) => ({ ...ctx, dias: fn(ctx.dias) });

export const Dias = accionesListaEntidades(conDias);

export const calendarioVacio = (): CalendarioConDias => ({
    id: '',
    descripcion: '',
    ambito: 'EMPRESA',
    padreId: '',
    padreDescripcion: '',
    empresaId: '',
    diasSemanaLaborables: null,
    diasSemanaLaborablesEfectivos: [],
    dias: [],
});

export const contextoDetalleCalendarioInicial: ContextoDetalleCalendario = {
    estado: 'INICIAL',
    calendario: calendarioVacio(),
    dias: listaEntidadesInicial<DiaCalendario>(),
    anio: new Date().getFullYear(),
    turnos: {},
    altaDia: nuevoDiaVacio(),
};

/**
 * Refresca cabecera y días desde la API (conserva año y día activo) y avisa al maestro
 * con el evento "calendario_cambiado" para sincronizar su lista.
 */
export const refrescarCalendario: ProcesarDetalle = async (contexto) => {
    const calendario = await getCalendario(contexto.calendario.id);
    const activo = contexto.dias.activo
        ? calendario.dias.find((d) => d.fecha === contexto.dias.activo?.fecha) ?? null
        : null;
    return [
        {
            ...contexto,
            calendario,
            dias: { lista: calendario.dias, total: calendario.dias.length, activo },
        },
        [["calendario_cambiado", itemDe(calendario)]],
    ];
};

/** Auto-guardado de la cabecera (los días de la semana se guardan aparte). */
export const guardarCalendario = async (
    contexto: ContextoDetalleCalendario,
    cabecera: CabeceraCalendario,
): Promise<void> => {
    const actual = contexto.calendario;
    if (cabecera.descripcion !== actual.descripcion ||
        cabecera.ambito !== actual.ambito ||
        cabecera.padreId !== actual.padreId) {
        await patchCalendario(cabecera.id, {
            descripcion: cabecera.descripcion,
            ambito: cabecera.ambito,
            padreId: cabecera.padreId,
        });
    }
};

/** Guarda los días laborables de la semana (payload: lista propia o null = hereda) y refresca. */
export const guardarDiasSemana: ProcesarDetalle = async (contexto, payload) => {
    await patchCalendario(contexto.calendario.id, {
        diasSemanaLaborables: payload as number[] | null,
    });
    return pipeCalendario(contexto, [refrescarCalendario]);
};

export const cambiarAnio: ProcesarDetalle = async (contexto, payload) => ({
    ...contexto,
    anio: payload as number,
});

const activarDiaPorFecha = (fecha: string) => async (contexto: ContextoDetalleCalendario) => ({
    ...contexto,
    dias: {
        ...contexto.dias,
        activo: contexto.dias.lista.find((d) => d.fecha === fecha) ?? null,
    },
});

/**
 * Pide el alta de un día. Payload `{ fecha?, base? }`: la fecha pulsada en la vista anual y,
 * si anula uno heredado, ese día.
 */
export const prepararAltaDia: ProcesarDetalle = async (contexto, payload) => {
    const { fecha, base } = (payload ?? {}) as { fecha?: string; base?: DiaCalendario };
    return {
        ...contexto,
        altaDia: fecha
            ? nuevoDiaDesde(fecha, base)
            : nuevoDiaVacio(`${contexto.anio}-01-01`),
    };
};

/** Pulsar un día de la vista anual (payload: fecha): crear, cambiar o anular un heredado. */
export const alPulsarDia: ProcesarDetalle = async (contexto, payload) => {
    const accion = accionAlPulsarDia(payload as string, contexto.calendario.dias);
    if (accion.accion === "CAMBIAR") {
        return {
            ...contexto,
            estado: 'CAMBIANDO_DIA',
            dias: { ...contexto.dias, activo: accion.dia },
        };
    }
    return {
        ...contexto,
        estado: 'CREANDO_DIA',
        altaDia: nuevoDiaDesde(accion.fecha, accion.base),
    };
};

/** Tras crear un día se va a su año (puede ser otro) y se activa. Payload: la fecha. */
export const onDiaCreado: ProcesarDetalle = async (contexto, payload) => {
    const fecha = payload as string;
    return pipeCalendario(contexto, [
        async (ctx) => ({ ...ctx, anio: anioDeFecha(fecha) }),
        refrescarCalendario,
        activarDiaPorFecha(fecha),
    ], payload);
};

export const onDiaCambiado: ProcesarDetalle = async (contexto, payload) => {
    const dia = payload as DiaCalendario;
    return pipeCalendario(contexto, [
        refrescarCalendario,
        activarDiaPorFecha(dia.fecha),
    ], payload);
};

export const onDiaBorrado: ProcesarDetalle = async (contexto, payload) => {
    return pipeCalendario(contexto, [
        async (ctx) => ({ ...ctx, dias: { ...ctx.dias, activo: null } }),
        refrescarCalendario,
    ], payload);
};

/** Tras copiar días se muestra el año destino (payload) con los días recargados. */
export const onDiasCopiados: ProcesarDetalle = async (contexto, payload) => {
    return pipeCalendario(contexto, [
        async (ctx) => ({ ...ctx, anio: payload as number }),
        refrescarCalendario,
    ], payload);
};

/**
 * Descripciones de los turnos por id. Es un adorno de los días especiales: si el usuario no
 * puede leer turnos, se muestra el id y el calendario sigue funcionando.
 */
const cargarTurnos = async (): Promise<Record<string, string>> => {
    try {
        const { datos } = await getTurnosCalendario({
            ...criteriaDefecto,
            paginacion: { limite: 1000, pagina: 1 },
        });
        return Object.fromEntries(datos.map((t) => [t.id, t.descripcion]));
    } catch {
        return {};
    }
};

const cargarCalendario: (_: string) => ProcesarDetalle = (id) => async (contexto) => {
    const [calendario, turnos] = await Promise.all([getCalendario(id), cargarTurnos()]);
    return pipeCalendario(contexto, [
        async (ctx) => ({
            ...ctx,
            calendario,
            turnos,
            dias: { lista: calendario.dias, total: calendario.dias.length, activo: null },
        }),
        'ABIERTO',
    ]);
};

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const id = payload as string;
    if (id) {
        return cargarCalendario(id)(contexto);
    }
    return {
        ...contexto,
        estado: 'INICIAL',
        calendario: calendarioVacio(),
        dias: listaEntidadesInicial<DiaCalendario>(),
    };
};
