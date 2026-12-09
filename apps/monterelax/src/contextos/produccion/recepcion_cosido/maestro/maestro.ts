import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import {
    accionesListaActivaEntidades,
    ProcesarListaActivaEntidades,
} from "@olula/lib/ListaActivaEntidades.js";
import { TareaCosido } from "../diseño.ts";
import {
    mensajeAlbaranesGenerados,
    mensajeTareasTerminadas,
    seGeneraAlbaran,
    seleccionConAlbaranadas,
    validarSeleccionAlbaran,
} from "../dominio.ts";
import {
    getTareasCosido,
    patchRecibirCosido,
    postGenerarAlbaranesCosido,
} from "../infraestructura.ts";
import {
    ContextoMaestroRecepcionCosido,
    EstadoMaestroRecepcionCosido,
} from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<
    EstadoMaestroRecepcionCosido,
    ContextoMaestroRecepcionCosido
>;

const conTareas =
    (fn: ProcesarListaActivaEntidades<TareaCosido>) =>
    (ctx: ContextoMaestroRecepcionCosido) => ({ ...ctx, tareas: fn(ctx.tareas) });

export const Tareas = accionesListaActivaEntidades(conTareas);

/** Quita de la selección las filas que ya no están en la lista. */
const depurarSeleccion = (ctx: ContextoMaestroRecepcionCosido): ContextoMaestroRecepcionCosido => {
    const ids = new Set(ctx.tareas.lista.map((t) => t.id));
    return { ...ctx, seleccionadas: ctx.seleccionadas.filter((id) => ids.has(id)) };
};

export const recargarTareas: ProcesarMaestro = async (contexto) => {
    const resultado = await getTareasCosido(contexto.tareas.criteria);
    return depurarSeleccion(
        (await Tareas.recargar(contexto, resultado)) as ContextoMaestroRecepcionCosido
    );
};

export const ampliarTareas: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getTareasCosido(payload as Criteria);
    return Tareas.ampliar(contexto, resultado);
};

export const limpiarAviso: ProcesarMaestro = async (contexto) => ({ ...contexto, aviso: null });

export const cambiarSeleccion: ProcesarMaestro = async (contexto, payload) => ({
    ...contexto,
    seleccionadas: payload as string[],
    aviso: null,
});

export const recibirCosido: ProcesarMaestro = async (contexto, payload) => {
    const unidadId = payload as string;
    await patchRecibirCosido(unidadId);
    return { ...contexto, aviso: { variante: "info", texto: mensajeTareasTerminadas(unidadId) } };
};

/** Agrupa la selección en los albaranes que se generarían y abre el resumen. */
export const prepararAlbaranes: ProcesarMaestro = async (contexto) => {
    if (seleccionConAlbaranadas(contexto.seleccionadas, contexto.tareas.lista)) {
        return { ...contexto, aviso: { variante: "error", texto: "Hay unidades seleccionadas ya albaranadas" } };
    }
    const resultado = validarSeleccionAlbaran(contexto.seleccionadas, contexto.tareas.lista);
    if (!resultado.valido) {
        return { ...contexto, aviso: { variante: "error", texto: resultado.error } };
    }
    return {
        ...contexto,
        estado: "CONFIRMANDO_ALBARANES",
        aviso: null,
        albaranesPrevistos: resultado.albaranes,
    };
};

/**
 * Genera en el servidor los albaranes del resumen que tienen proveedor y tarifa,
 * cierra el resumen y vacía la selección. Si el servidor rechaza la petición, el
 * error salta antes de cambiar el contexto y el resumen sigue abierto.
 */
export const generarAlbaranes: ProcesarMaestro = async (contexto) => {
    const generables = contexto.albaranesPrevistos.filter(seGeneraAlbaran);
    const generados = generables.length > 0 ? await postGenerarAlbaranesCosido(generables) : [];
    return {
        ...contexto,
        estado: "INICIAL",
        albaranesPrevistos: [],
        seleccionadas: [],
        aviso:
            generados.length > 0
                ? { variante: "info", texto: mensajeAlbaranesGenerados(generados) }
                : null,
    };
};

/** Cancelar: cierra el resumen sin generar nada. */
export const cerrarResumenAlbaranes: ProcesarMaestro = async (contexto) => ({
    ...contexto,
    estado: "INICIAL",
    albaranesPrevistos: [],
});
