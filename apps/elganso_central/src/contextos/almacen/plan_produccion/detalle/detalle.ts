import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { CabeceraPlanProduccion, DestinoLineas, PlanConDestino } from "../diseño.ts";
import {
    ALMACEN_DEFECTO, anadirLinea, aplicarDestino, cabeceraAlCargar, cabeceraPlanVacia, cambiarCantidad, cambiosCabecera,
    conservarDestinoSinLineas, destinoDeCabecera, destinoLineaNueva, repartirCantidad, FilaResuelta, fusionarPegado, quitarLinea, quitarLineas,
    rejillaModificada,
} from "../dominio.ts";
import {
    getNombreAlmacen, getPlanProduccion, getTallasArticulo, patchLineasPlanProduccion, patchPlanProduccion,
} from "../infraestructura.ts";
import { ContextoDetallePlanProduccion, EstadoDetallePlanProduccion } from "./diseño.ts";

type ProcesarDetalle = ProcesarContexto<EstadoDetallePlanProduccion, ContextoDetallePlanProduccion>;

export const contextoDetallePlanInicial: ContextoDetallePlanProduccion = {
    estado: 'INICIAL',
    cabecera: cabeceraPlanVacia,
    lineas: [],
    rejilla: [],
    seleccionPedido: [],
};

/**
 * Carga el plan. El payload es su id o, si acaba de crearse o copiarse, el id con el
 * destino que heredarán sus primeras líneas. Un plan sin líneas toma AWEB si no tiene almacén.
 */
export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const { id, destino } = typeof payload === 'object' && payload !== null
        ? payload as PlanConDestino
        : { id: payload as string | undefined, destino: undefined };
    if (!id) return { ...contextoDetallePlanInicial, estado: 'INICIAL' };

    const leido = await getPlanProduccion(id);
    const { lineas } = leido;
    const cabecera = cabeceraAlCargar(leido.cabecera, lineas, destino);
    const nombreAlmacen = cabecera.almacenId === ALMACEN_DEFECTO && !cabecera.nombreAlmacen
        ? await getNombreAlmacen(ALMACEN_DEFECTO)
        : cabecera.nombreAlmacen;
    return { ...contexto, estado: 'ABIERTO', cabecera: { ...cabecera, nombreAlmacen }, lineas, rejilla: lineas };
};

/**
 * Refresca la cabecera tras guardarla. Proveedor, almacén y fecha de entrega se
 * aplican en el servidor a todas las líneas, así que si la rejilla tiene cambios
 * sin guardar se les aplica también el destino (si no, al guardar la rejilla se
 * revertiría) y se conservan; si no los tiene, se toma la rejilla del servidor.
 */
export const refrescarCabecera: ProcesarDetalle = async (contexto, payload) => {
    const guardada = (payload as CabeceraPlanProduccion | undefined) ?? contexto.cabecera;
    const leido = await getPlanProduccion(contexto.cabecera.id);
    const { lineas } = leido;
    const cabecera = conservarDestinoSinLineas(leido.cabecera, lineas, guardada);
    const rejilla = rejillaModificada(contexto.lineas, contexto.rejilla)
        ? aplicarDestino(contexto.rejilla, destinoDeCabecera(cabecera))
        : lineas;
    return [
        { ...contexto, cabecera, lineas, rejilla },
        [["plan_cambiado", cabecera]],
    ];
};

/** Auto-guardado de la cabecera (se llama desde useModelo). */
export const guardarPlan = async (
    contexto: ContextoDetallePlanProduccion,
    cabecera: CabeceraPlanProduccion
): Promise<void> => {
    const cambios = cambiosCabecera(contexto.cabecera, cabecera);
    if (Object.keys(cambios).length > 0) {
        await patchPlanProduccion(cabecera.id, cambios);
    }
};

export const cambiarCantidadRejilla: ProcesarDetalle = async (contexto, payload) => {
    const { indice, talla, cantidad } = payload as { indice: number; talla: string; cantidad: number };
    return { ...contexto, rejilla: cambiarCantidad(contexto.rejilla, indice, talla, cantidad) };
};

export const quitarLineaRejilla: ProcesarDetalle = async (contexto, payload) => ({
    ...contexto,
    rejilla: quitarLinea(contexto.rejilla, payload as number),
});

export const quitarLineasRejilla: ProcesarDetalle = async (contexto, payload) => ({
    ...contexto,
    rejilla: quitarLineas(contexto.rejilla, payload as string[]),
});

/** Consulta las tallas de la referencia (error si no existe) y añade la línea. */
/**
 * El payload trae la referencia, la cantidad total a repartir entre sus tallas (según
 * su escandallo o a partes iguales) y el destino (proveedor, almacén, fecha de entrega)
 * que muestra la cabecera en pantalla, aunque su auto-guardado aún no haya terminado.
 */
export const anadirLineaRejilla: ProcesarDetalle = async (contexto, payload) => {
    const { referencia: texto, cantidad, destino } =
        payload as { referencia: string; cantidad?: number; destino?: DestinoLineas };
    const referencia = String(texto ?? "").trim();
    if (!referencia) return contexto;
    const destinoLinea = destino ?? destinoLineaNueva(contexto.cabecera);

    const [articulo] = await getTallasArticulo([referencia]);
    if (!articulo) {
        throw { nombre: "Referencia no encontrada", descripcion: `La referencia ${referencia} no existe` };
    }
    return {
        ...contexto,
        rejilla: anadirLinea(contexto.rejilla, articulo, destinoLinea, repartirCantidad(articulo, cantidad ?? 0)),
    };
};

export const descartarRejilla: ProcesarDetalle = async (contexto) => ({
    ...contexto,
    rejilla: contexto.lineas,
});

export const guardarRejilla: ProcesarDetalle = async (contexto) => {
    await patchLineasPlanProduccion(contexto.cabecera.id, contexto.rejilla);
    const leido = await getPlanProduccion(contexto.cabecera.id);
    const { lineas } = leido;
    const cabecera = conservarDestinoSinLineas(leido.cabecera, lineas, contexto.cabecera);
    return [
        { ...contexto, cabecera, lineas, rejilla: lineas },
        [["plan_cambiado", cabecera]],
    ];
};

/** Fusiona en la rejilla en memoria las filas válidas del modal de pegado. */
export const importarPegado: ProcesarDetalle = async (contexto, payload) => ({
    ...contexto,
    rejilla: fusionarPegado(contexto.rejilla, payload as FilaResuelta[], destinoLineaNueva(contexto.cabecera)),
});

export const solicitarPedido: ProcesarDetalle = async (contexto, payload) => ({
    ...contexto,
    estado: 'CREANDO_PEDIDO',
    seleccionPedido: payload as string[],
});

/** El modal ya creó el pedido: se recarga el plan para ver sus códigos en la rejilla. */
export const recargarTrasPedido: ProcesarDetalle = async (contexto) => {
    const { cabecera, lineas } = await getPlanProduccion(contexto.cabecera.id);
    // plan_cambiado: el maestro muestra el pedido nuevo en la columna Pedidos
    return [
        { ...contexto, estado: 'ABIERTO', cabecera, lineas, rejilla: lineas, seleccionPedido: [] },
        [["plan_cambiado", cabecera]],
    ];
};

export const cancelarPedido: ProcesarDetalle = async (contexto) => ({
    ...contexto,
    estado: 'ABIERTO',
    seleccionPedido: [],
});
