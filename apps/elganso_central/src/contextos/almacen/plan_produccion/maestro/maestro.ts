import { descargarDocumento } from "@olula/lib/api/documentos.ts";
import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.ts";
import { FormatoExportacion, ItemPlanProduccion, PlanConDestino } from "../diseño.ts";
import { nombreExportacion, planesAExportar, validarProveedoresExportacion } from "../dominio.ts";
import {
    exportarPlanesProduccion, getPlanesProduccion, getPlanProduccion, getResumenPlanes,
} from "../infraestructura.ts";
import { ContextoMaestroPlanProduccion, EstadoMaestroPlanProduccion } from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroPlanProduccion, ContextoMaestroPlanProduccion>;

const conPlanes = (fn: ProcesarListaActivaEntidades<ItemPlanProduccion>) =>
    (ctx: ContextoMaestroPlanProduccion) => ({ ...ctx, planes: fn(ctx.planes) });

export const Planes = accionesListaActivaEntidades(conPlanes);

export const recargarPlanes: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getPlanesProduccion(payload as Criteria);
    return Planes.recargar(contexto, resultado);
};

export const ampliarPlanes: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getPlanesProduccion(payload as Criteria);
    return Planes.ampliar(contexto, resultado);
};

/**
 * El modal ya hizo el POST (alta o copia); se obtiene la cabecera, se incluye en la
 * lista y se guarda el destino que heredarán sus primeras líneas.
 */
export const incluirPlanCreado: ProcesarMaestro = async (contexto, payload) => {
    const nuevo = payload as PlanConDestino;
    const { cabecera } = await getPlanProduccion(nuevo.id);
    return {
        ...contexto,
        estado: "INICIAL",
        destinoNuevo: nuevo,
        planes: {
            ...contexto.planes,
            lista: [cabecera, ...contexto.planes.lista],
            total: contexto.planes.total + 1,
            activo: cabecera.id,
        },
    };
};

export const cambiarSeleccionados: ProcesarMaestro = async (contexto, payload) => ({
    ...contexto,
    seleccionados: payload as string[],
});

/**
 * Descarga la propuesta de pedido (Excel o, con payload "pdf", informe PDF) de los planes
 * marcados con la multiselección o, si no hay ninguno marcado, del plan activo. Si son
 * varios planes, todos deben ser del mismo proveedor.
 */
export const exportarSeleccionados: ProcesarMaestro = async (contexto, payload) => {
    const ids = planesAExportar(contexto.seleccionados, contexto.planes.activo);
    if (ids.length === 0) return contexto;
    if (ids.length > 1) {
        const { proveedores } = await getResumenPlanes([], ids);
        validarProveedoresExportacion(ids, proveedores);
    }
    const formato: FormatoExportacion = payload === "pdf" ? "pdf" : "xlsx";
    const fichero = await exportarPlanesProduccion(ids, formato);
    await descargarDocumento(fichero, nombreExportacion(new Date(), formato));
    return contexto;
};
