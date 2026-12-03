import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { criteriaQuery } from "@olula/lib/infraestructura.ts";
import {
    AdquirirOrden,
    AlbaranarOrden,
    CambiosLineaOrdenAlmacen,
    CambioPedido,
    CambiosOrdenAlmacen,
    DeleteLineasOrden,
    DeleteOrden,
    DiferenciaPedidoOrden,
    GetDiferenciasPedidoOrden,
    GetOrden,
    GetOrdenes,
    AccionParada,
    GetRecorridoOrden,
    MotivoRecorridoFormula,
    RecorridoOrden,
    ItemOrdenAlmacen,
    LecturaCajaOrden,
    LecturaLineaOrden,
    LineaOrdenAlmacen,
    NuevaEntradaDesdePedido,
    NuevaLecturaCajaOrden,
    NuevaLecturaOrden,
    NuevaLecturaUbicacionOrden,
    NuevaLineaOrdenAlmacen,
    NuevaOrdenAlmacen,
    OrdenAlmacen,
    PatchLineaOrden,
    PatchOrden,
    PostEntradaDesdePedido,
    PostLineasOrden,
    PostOrden,
    TerminarOrden,
    PostColocacion,
    GetImpresorasEtiquetas,
    GetReportEtiquetasOrden,
    PostImprimirEtiquetasOrden,
    AgenciaEnvio,
    GetAgenciasEnvio,
    GetEtiquetaEnvio,
    NuevoEnvioAgencia,
    PostEnvioAgencia,
} from "./diseño.ts";
import { tAlmacen } from "../i18n/index.ts";


// Tipos API (snake_case)

interface LecturaCajaOrdenApi {
    id: string;
    caja_id: string;
    lpn: string;
    ubicacion_destino_id: string | null;
    ubicacion_destino: string | null;
    caja_destino_id: string | null;
    caja_destino: string | null;
    caja_completa: boolean;
    fecha_hora: string;
}

interface OrdenAlmacenApi {
    id: string;
    fecha: string;
    tipo: "ENTRADA" | "SALIDA" | "TRASPASO";
    almacen_id: string;
    almacen: string;
    abierta: boolean;
    estado: string;
    descripcion: string;
    ubicacion_origen_id: string | null;
    ubicacion_origen: string | null;
    caja_origen_id: string | null;
    ubicacion_destino_id: string | null;
    ubicacion_destino: string | null;
    caja_destino_id: string | null;
    pasos_pick: string | null;
    pasos_drop: string | null;
    lineas: LineaOrdenAlmacenApi[];
    lecturas_caja: LecturaCajaOrdenApi[];
    albaranes?: AlbaranOrdenApi[];
    es_colocacion?: boolean;
    pedido_compra_id?: string | number | null;
    tiene_cajas?: boolean;
    responsable_id?: string | null;
}

interface AlbaranOrdenApi {
    id: string | number;
    codigo: string;
    agencia_envio?: string | null;
    numero_tracking?: string | null;
}

interface LecturaLineaOrdenApi {
    id: string;
    sku: string;
    lote_id: string | null;
    cantidad: number;
    ubicacion_origen_id: string | null;
    ubicacion_origen: string | null;
    caja_origen_id: string | null;
    caja_origen: string | null;
    ubicacion_destino_id: string | null;
    ubicacion_destino: string | null;
    caja_destino_id: string | null;
    caja_destino: string | null;
    fecha_hora: string;
    lectura_caja_id: string | null;
    fase?: "PICK" | "DROP" | null;
}

export interface LineaOrdenAlmacenApi {
    id: string;
    sku: string;
    articulo: string;
    lote_id: string | null;
    por_lotes: boolean;
    cantidad_prevista: number;
    cantidad_real?: number;
    ubicacion_origen_id: string | null;
    ubicacion_origen: string | null;
    caja_origen_id: string | null;
    caja_origen: string | null;
    ubicacion_destino_id: string | null;
    ubicacion_destino: string | null;
    caja_destino_id: string | null;
    caja_destino: string | null;
    linea_pick_id: string | null;
    pasos_pick: string | null;
    pasos_drop: string | null;
    cantidad_pick?: number;
    pedido_venta_id: string | null;
    pedido_venta: string | null;
    cliente: string | null;
    cambio_pedido: CambioPedido | null;
    cantidad_pedido_anterior: number | null;
    lecturas: LecturaLineaOrdenApi[];
}

interface NuevaLineaOrdenAlmacenApi {
    sku: string;
    lote_id: string | null;
    cantidad_prevista: number;
    ubicacion_origen_id: string | null;
    caja_origen_id: string | null;
    ubicacion_destino_id: string | null;
    caja_destino_id: string | null;
    pasos_pick?: string | null;
    pasos_drop?: string | null;
}

export interface ItemOrdenApi {
    id: string;
    fecha: string;
    tipo: string;
    abierta: boolean;
    estado: string;
    descripcion: string;
    ubicacion_origen_id: string | null;
    caja_origen_id: string | null;
    ubicacion_destino_id: string | null;
    caja_destino_id: string | null;
    responsable_id: string | null;
}

const baseUrl = `/almacen/orden`;

// Mappers API → dominio

export const lecturaCajaOrdenDesdeApi = (api: LecturaCajaOrdenApi): LecturaCajaOrden => ({
    id: api.id,
    idCaja: api.caja_id,
    lpn: api.lpn,
    idUbicacionDestino: api.ubicacion_destino_id,
    ubicacionDestino: api.ubicacion_destino,
    idCajaDestino: api.caja_destino_id,
    cajaDestino: api.caja_destino,
    cajaCompleta: api.caja_completa,
    fechaHora: new Date(api.fecha_hora),
});

const albaranOrdenDesdeApi = (api: AlbaranOrdenApi) => ({
    id: String(api.id),
    codigo: api.codigo,
    ...(api.numero_tracking
        ? { agenciaEnvio: api.agencia_envio ?? "", numeroTracking: api.numero_tracking }
        : {}),
});

export const ordenDesdeApi = (api: OrdenAlmacenApi): OrdenAlmacen => ({
    id: api.id,
    fecha: api.fecha,
    tipo: api.tipo,
    almacenId: api.almacen_id,
    almacen: api.almacen,
    abierta: api.abierta,
    estado: api.estado,
    descripcion: api.descripcion,
    idUbicacionOrigen: api.ubicacion_origen_id,
    ubicacionOrigen: api.ubicacion_origen,
    idCajaOrigen: api.caja_origen_id,
    idUbicacionDestino: api.ubicacion_destino_id,
    ubicacionDestino: api.ubicacion_destino,
    idCajaDestino: api.caja_destino_id,
    pasosPick: api.pasos_pick,
    pasosDrop: api.pasos_drop,
    lineas: api.lineas.map(lineaOrdenDesdeApi),
    lecturasCaja: (api.lecturas_caja ?? []).map(lecturaCajaOrdenDesdeApi),
    albaranes: (api.albaranes ?? []).map(albaranOrdenDesdeApi),
    esColocacion: !!api.es_colocacion,
    idResponsable: api.responsable_id ?? null,
    idPedidoCompra: api.pedido_compra_id != null ? String(api.pedido_compra_id) : null,
    tieneCajas: !!api.tiene_cajas,
});

export const lecturaLineaOrdenDesdeApi = (api: LecturaLineaOrdenApi): LecturaLineaOrden => ({
    id: api.id,
    sku: api.sku,
    loteId: api.lote_id,
    cantidad: api.cantidad,
    idUbicacionOrigen: api.ubicacion_origen_id,
    ubicacionOrigen: api.ubicacion_origen,
    idCajaOrigen: api.caja_origen_id,
    cajaOrigen: api.caja_origen,
    idUbicacionDestino: api.ubicacion_destino_id,
    ubicacionDestino: api.ubicacion_destino,
    idCajaDestino: api.caja_destino_id,
    cajaDestino: api.caja_destino,
    fechaHora: new Date(api.fecha_hora),
    idLecturaCaja: api.lectura_caja_id,
    fase: api.fase ?? null,
});

export const lineaOrdenDesdeApi = (api: LineaOrdenAlmacenApi): LineaOrdenAlmacen => ({
    id: api.id,
    sku: api.sku,
    articulo: api.articulo,
    loteId: api.lote_id,
    porLotes: api.por_lotes,
    cantidadPrevista: api.cantidad_prevista,
    ...(api.cantidad_real !== undefined ? { cantidadReal: api.cantidad_real } : {}),
    idUbicacionOrigen: api.ubicacion_origen_id,
    ubicacionOrigen: api.ubicacion_origen,
    idCajaOrigen: api.caja_origen_id,
    cajaOrigen: api.caja_origen,
    idUbicacionDestino: api.ubicacion_destino_id,
    ubicacionDestino: api.ubicacion_destino,
    idCajaDestino: api.caja_destino_id,
    cajaDestino: api.caja_destino,
    idLineaPick: api.linea_pick_id,
    pasosPick: api.pasos_pick,
    pasosDrop: api.pasos_drop,
    cantidadPick: api.cantidad_pick,
    pedidoVentaId: api.pedido_venta_id != null ? String(api.pedido_venta_id) : null,
    pedidoVenta: api.pedido_venta ?? null,
    cliente: api.cliente ?? null,
    cambioPedido: api.cambio_pedido ?? null,
    cantidadPedidoAnterior: api.cantidad_pedido_anterior ?? null,
    lecturas: api.lecturas.map(lecturaLineaOrdenDesdeApi),
});

// Mappers dominio → API

// export const lineaOrdenAApi = (linea: LineaOrdenAlmacen): LineaOrdenAlmacenApi => ({
//     id: linea.id,
//     sku: linea.sku,
//     articulo: linea.articulo,
//     lote_id: linea.loteId,
//     cantidad_prevista: linea.cantidadPrevista,
//     ...(linea.cantidadReal !== undefined ? { cantidad_real: linea.cantidadReal } : {}),
//     ubicacion_origen_id: linea.idUbicacionOrigen,
//     ubicacion_origen: linea.ubicacion_origen,
//     caja_origen_id: linea.idCajaOrigen,
//     ubicacion_destino_id: linea.idUbicacionDestino,
//     caja_destino_id: linea.idCajaDestino,
//     lecturas: linea.lecturas
//         ? linea.lecturas.map((lectura) => ({
//             id: lectura.id,
//             sku: lectura.sku,
//             lote_id: lectura.loteId,
//             cantidad: lectura.cantidad,
//             ubicacion_origen_id: lectura.idUbicacionOrigen,
//             ubicacion_origen: lectura.ubicacionOrigen,
//             caja_origen_id: lectura.idCajaOrigen,
//             caja_origen: lectura.cajaOrigen,
//             ubicacion_destino_id: lectura.idUbicacionDestino,
//             ubicacion_destino: lectura.ubicacionDestino,
//             caja_destino_id: lectura.idCajaDestino,
//             caja_destino: lectura.cajaDestino,
//             fecha_hora: lectura.fechaHora.toISOString(),
//             lectura_caja_id: lectura.idLecturaCaja,
//         }))
//         : [],
// });

const nuevaLineaOrdenAApi = (linea: NuevaLineaOrdenAlmacen): NuevaLineaOrdenAlmacenApi => ({
    sku: linea.sku,
    lote_id: linea.loteId,
    cantidad_prevista: linea.cantidadPrevista,
    ubicacion_origen_id: linea.idUbicacionOrigen,
    caja_origen_id: linea.idCajaOrigen,
    ubicacion_destino_id: linea.idUbicacionDestino,
    caja_destino_id: linea.idCajaDestino,
    pasos_pick: linea.pasosPick,
    pasos_drop: linea.pasosDrop,
});

export const itemOrdenDesdeApi = (api: ItemOrdenApi): ItemOrdenAlmacen => ({
    id: api.id,
    fecha: api.fecha,
    tipo: api.tipo,
    abierta: api.abierta,
    estado: api.estado,
    descripcion: api.descripcion,
    idUbicacionOrigen: api.ubicacion_origen_id,
    idCajaOrigen: api.caja_origen_id,
    idUbicacionDestino: api.ubicacion_destino_id,
    idCajaDestino: api.caja_destino_id,
    idResponsable: api.responsable_id,
});

const nuevaOrdenAApi = (orden: NuevaOrdenAlmacen) => ({
    // fecha: (orden.fecha as Date).toISOString().slice(0, 10),
    tipo_orden: orden.tipoOrden,
    almacen_id: orden.almacenId,
    abierta: orden.abierta,
    pasos_pick: orden.pasosPick ?? null,
    pasos_drop: orden.pasosDrop ?? null,
});

const cambiosOrdenAApi = (cambios: CambiosOrdenAlmacen) => {
    const payload: Record<string, unknown> = {};
    if (cambios.idCajaOrigen !== undefined) payload.caja_origen_id = cambios.idCajaOrigen;
    if (cambios.idUbicacionOrigen !== undefined) payload.ubicacion_origen_id = cambios.idUbicacionOrigen;
    if (cambios.idCajaDestino !== undefined) payload.caja_destino_id = cambios.idCajaDestino;
    if (cambios.idUbicacionDestino !== undefined) payload.ubicacion_destino_id = cambios.idUbicacionDestino;
    if (cambios.descripcion !== undefined) payload.descripcion = cambios.descripcion;
    return payload;
};

const cambiosLineaOrdenAApi = (cambios: CambiosLineaOrdenAlmacen) => {
    const payload: Record<string, unknown> = {};
    if (cambios.sku !== undefined) payload.sku = cambios.sku;
    if (cambios.loteId !== undefined) payload.lote_id = cambios.loteId;
    if (cambios.cantidadPrevista !== undefined) payload.cantidad_prevista = cambios.cantidadPrevista;
    if (cambios.idUbicacionOrigen !== undefined) payload.ubicacion_origen_id = cambios.idUbicacionOrigen;
    if (cambios.idCajaOrigen !== undefined) payload.caja_origen_id = cambios.idCajaOrigen;
    if (cambios.idUbicacionDestino !== undefined) payload.ubicacion_destino_id = cambios.idUbicacionDestino;
    if (cambios.idCajaDestino !== undefined) payload.caja_destino_id = cambios.idCajaDestino;
    if (cambios.pasosPick !== undefined) payload.pasos_pick = cambios.pasosPick;
    if (cambios.pasosDrop !== undefined) payload.pasos_drop = cambios.pasosDrop;
    return payload;
};

// Funciones CRUD

export const getOrdenes: GetOrdenes = (filtro, orden, paginacion) => {
    const q = criteriaQuery(filtro, orden, paginacion);
    return RestAPI.get<{ datos: ItemOrdenApi[]; total: number }>(baseUrl + q).then((respuesta) => ({
        datos: respuesta.datos.map(itemOrdenDesdeApi),
        total: respuesta.total,
    }));
};

export const getOrden: GetOrden = async (id) => {
    const respuesta = await RestAPI.get<{ datos: OrdenAlmacenApi }>(`${baseUrl}/${id}`);
    return ordenDesdeApi(respuesta.datos);
};

export const postOrden: PostOrden = async (nuevaOrden) => {
    const respuesta = await RestAPI.post(baseUrl, nuevaOrdenAApi(nuevaOrden), tAlmacen("orden.errorAlCrearLaOrden"));
    return respuesta.id as string;
};

export const patchOrden: PatchOrden = async (id, cambios) => {
    await RestAPI.patch(`${baseUrl}/${id}`, cambiosOrdenAApi(cambios), tAlmacen("orden.errorAlActualizarLaOrden"));
};

export const deleteOrden: DeleteOrden = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, tAlmacen("orden.errorAlBorrarLaOrden"));
};

export const postLineasOrden: PostLineasOrden = async (id, lineas) => {
    const payload = lineas.map(nuevaLineaOrdenAApi);
    await RestAPI.post(`${baseUrl}/${id}/linea`, payload, tAlmacen("orden.errorAlCrearLineasDeLa"));
};

export const patchLineaOrden: PatchLineaOrden = async (id, lineaId, cambios) => {
    await RestAPI.patch(
        `${baseUrl}/${id}/linea/${lineaId}`,
        cambiosLineaOrdenAApi(cambios),
        tAlmacen("orden.errorAlActualizarLaLinea")
    );
};

export const deleteLineasOrden: DeleteLineasOrden = async (id, lineaIds) => {
    await RestAPI.patch(
        `${baseUrl}/${id}/linea/borrar`,
        { linea_ids: lineaIds },
        tAlmacen("orden.errorAlBorrarLineasDeLa")
    );
};

interface SkuLoteApi {
    id: string;
    descripcion: string;
    lote_id: string | null;
}

export const getSkuLote = async (codigo: string) => {
    const respuesta = await RestAPI.get<{ datos: SkuLoteApi }>(
        `/almacen/articulo/sku_lote/${codigo}`
    );
    return {
        sku: respuesta.datos.id,
        descripcion: respuesta.datos.descripcion,
        loteId: respuesta.datos.lote_id,
    };
};

export const registrarLecturasOrden = async (
    id: string,
    lecturas: NuevaLecturaOrden[]
): Promise<void> => {
    await RestAPI.post(
        `${baseUrl}/${id}/lecturas`,
        {
            lecturas: lecturas.map(lectura => ({
                sku: lectura.sku,
                lote_id: lectura.idLote,
                linea_id: lectura.idLinea,
                cantidad: lectura.cantidad,
                ubicacion_origen_id: lectura.idUbicacionOrigen,
                caja_origen_id: lectura.idCajaOrigen,
                caja_completa: lectura.cajaCompleta,
                ubicacion_destino_id: lectura.idUbicacionDestino,
                caja_destino_id: lectura.idCajaDestino,
                fase: lectura.fase ?? null,
            })),
        },
        tAlmacen("orden.errorAlRegistrarLecturasDeLa")
    );
};

export const registrarLecturaCajaOrden = async (
    id: string,
    lectura: NuevaLecturaCajaOrden
): Promise<void> => {
    await RestAPI.post(
        `${baseUrl}/${id}/lectura_caja`,
        {
            caja_id: lectura.cajaId,
            caja_completa: lectura.cajaCompleta,
            ubicacion_destino_id: lectura.idUbicacionDestino,
            caja_destino_id: lectura.idCajaDestino,
        },
        tAlmacen("orden.errorAlRegistrarLecturaDeCaja")
    );
};


export const deleteLecturaOrden = async (id: string, lecturaId: string): Promise<void> => {
    await RestAPI.delete(`${baseUrl}/${id}/lectura/${lecturaId}`, tAlmacen("orden.errorAlBorrarLaLectura"));
};

export const registrarLecturaUbicacionOrden = async (
    id: string,
    lectura: NuevaLecturaUbicacionOrden
): Promise<void> => {
    await RestAPI.post(
        `${baseUrl}/${id}/lectura_ubicacion`,
        {
            ubicacion_id: lectura.idUbicacion,
            ubicacion_destino_id: lectura.idUbicacionDestino,
            caja_destino_id: lectura.idCajaDestino,
        },
        tAlmacen("orden.errorAlRegistrarLecturaDeUbicacion")
    );
};

export const postEntradaDesdePedido: PostEntradaDesdePedido = async (nueva: NuevaEntradaDesdePedido) => {
    const respuesta = await RestAPI.post(
        `${baseUrl}/desde_pedido_compra`,
        { ubicacion_id: nueva.ubicacionId, pedido_id: nueva.pedidoCompraId },
        tAlmacen("orden.errorAlCrearEntradaDesdePedido")
    );
    return respuesta.id as string;
};

export const adquirirOrden: AdquirirOrden = async (id, forzar = false) => {
    await RestAPI.patch(
        `${baseUrl}/${id}/adquirir${forzar ? "?forzar=true" : ""}`, {}, tAlmacen("orden.errorAlAdquirirLaOrden"));
};

export interface DevolucionSobrante {
    lineaId: string;
    cantidad: number;
    loteId: string | null;
    idUbicacionDestino: string | null;
    idCajaDestino: string | null;
}

/** Devuelve a una ubicación o caja el material recogido de más en una línea de salida. */
export const devolverSobrante = async (id: string, devolucion: DevolucionSobrante): Promise<void> => {
    await RestAPI.patch(
        `${baseUrl}/${id}/devolver_sobrante`,
        {
            linea_id: devolucion.lineaId,
            cantidad: devolucion.cantidad,
            lote_id: devolucion.loteId,
            ubicacion_destino_id: devolucion.idUbicacionDestino,
            caja_destino_id: devolucion.idCajaDestino,
        },
        tAlmacen("orden.errorAlDevolverElSobrante")
    );
};

export const terminarOrden: TerminarOrden = async (id) => {
    await RestAPI.patch(`${baseUrl}/${id}/terminar`, {}, tAlmacen("orden.errorAlTerminarLaOrden"));
};

/** La salida genera sus albaranes de venta; la entrada, el de compra (normalmente al terminarla). */
export const albaranarOrden: AlbaranarOrden = async ({ id, tipo }) => {
    const ruta = tipo === "ENTRADA" ? "albaranar_entrada" : "albaranar";
    const respuesta = await RestAPI.patch(
        `${baseUrl}/${id}/${ruta}`, {}, tAlmacen("orden.errorAlAlbaranarLaOrden"),
    ) as unknown as { albaranes?: { id: string | number; codigo: string }[] } | undefined;
    return (respuesta?.albaranes ?? []).map((a) => ({ id: String(a.id), codigo: a.codigo }));
};

interface DiferenciaPedidoOrdenApi {
    tipo: "FALTA" | "SOBRA";
    pedido_id: string;
    pedido: string;
    linea_pedido_id: string;
    sku: string;
    descripcion: string;
    pendiente_pedido: number;
    en_orden: number;
    en_otras_salidas: number;
    diferencia: number;
}

export const diferenciaPedidoDesdeApi = (api: DiferenciaPedidoOrdenApi): DiferenciaPedidoOrden => ({
    tipo: api.tipo,
    pedidoId: String(api.pedido_id),
    pedido: api.pedido,
    lineaPedidoId: String(api.linea_pedido_id),
    sku: api.sku,
    descripcion: api.descripcion,
    pendientePedido: Number(api.pendiente_pedido),
    enOrden: Number(api.en_orden),
    enOtrasSalidas: Number(api.en_otras_salidas),
    diferencia: Number(api.diferencia),
});

export const getDiferenciasPedidoOrden: GetDiferenciasPedidoOrden = async (id) => {
    const respuesta = await RestAPI.get<{ datos: DiferenciaPedidoOrdenApi[] }>(
        `${baseUrl}/${id}/diferencias_pedido`,
    );
    return respuesta.datos.map(diferenciaPedidoDesdeApi);
};

export const getReportEtiquetasOrden: GetReportEtiquetasOrden = async (id) =>
    RestAPI.blob(`/almacen/caja/report-por-orden-origen/${id}`, tAlmacen("orden.errorAlObtenerElReportDe"));

type ImpresoraEtiquetasApi = {
    codigo: string;
    descripcion: string;
    ancho_mm: number;
    alto_mm: number;
    modo_salida: string;
};

export const getImpresorasEtiquetas: GetImpresorasEtiquetas = async () => {
    const respuesta = await RestAPI.get<{ datos: ImpresoraEtiquetasApi[] }>("/almacen/impresora");
    return respuesta.datos.map((api) => ({
        codigo: api.codigo,
        descripcion: api.descripcion,
        anchoMm: api.ancho_mm,
        altoMm: api.alto_mm,
        modoSalida: api.modo_salida,
    }));
};

export const postImprimirEtiquetasOrden: PostImprimirEtiquetasOrden = async (ordenId, impresora) => {
    await RestAPI.post(
        `/almacen/caja/imprimir-etiquetas-por-orden-origen/${ordenId}`,
        { impresora },
        "Error al imprimir las etiquetas",
    );
};

export const postColocacion: PostColocacion = async (id) => {
    const respuesta = await RestAPI.post(`${baseUrl}/${id}/colocacion`, {}, tAlmacen("orden.errorAlCrearLaOrdenDe"));
    return respuesta.id as string;
};

export const crearLineaSubcajaPalet = async (
    ordenId: string,
    datos: { sku: string; cantidad: number; idCajaOrigen: string; idUbicacionDestino: string },
): Promise<void> => {
    await RestAPI.post(
        `${baseUrl}/${ordenId}/linea_subcaja_palet`,
        {
            sku: datos.sku,
            cantidad: datos.cantidad,
            caja_origen_id: datos.idCajaOrigen,
            ubicacion_destino_id: datos.idUbicacionDestino,
        },
        tAlmacen("orden.errorAlCrearLineaDeSubcaja")
    );
};


export const crearCajasOrden = async (ordenId: string): Promise<void> => {
    await RestAPI.post(`${baseUrl}/${ordenId}/cajas`, {}, tAlmacen("orden.errorAlCrearCajasDeLa"));
};


export interface ItemStockDesgloseCaja {
    cajaId: string | null;
    lpn: string | null;
    loteId: string | null;
    cantidad: number;
}

interface ItemStockDesgloseCajaApi {
    caja_id: string | null;
    lpn: string | null;
    lote_id: string | null;
    cantidad: number;
}

interface ItemStockUbicacionApi {
    id: string;
}

const desgloseDesdeApi = (api: ItemStockDesgloseCajaApi): ItemStockDesgloseCaja => ({
    cajaId: api.caja_id,
    lpn: api.lpn,
    loteId: api.lote_id,
    cantidad: api.cantidad,
});

/**
 * Obtiene el desglose de stock (suelto vs en cajas) para un SKU en una ubicación.
 * Resuelve primero el stock_ubicacion_id a partir de ubicacion_id y sku (articulo_id).
 * Retorna null si no hay stock de ese SKU en esa ubicación.
 */
export const getStockDesgloseCaja = async (
    ubicacionId: string,
    articuloId: string,
    loteId?: string,
): Promise<ItemStockDesgloseCaja[] | null> => {
    const q = criteriaQuery(
        [['ubicacion_id', '=', ubicacionId], ['articulo_id', '=', articuloId]],
        undefined,
        undefined,
    );
    const lista = await RestAPI.get<{ datos: ItemStockUbicacionApi[] }>(
        `/almacen/stock_ubicacion${q}`
    );
    if (!lista.datos.length) return null;

    const stockUbicacionId = lista.datos[0].id;
    const params = loteId ? `?lote_id=${loteId}` : '';
    const desglose = await RestAPI.get<{ datos: ItemStockDesgloseCajaApi[] }>(
        `/almacen/stock_ubicacion/${stockUbicacionId}/desglose_caja${params}`
    );
    return desglose.datos.map(desgloseDesdeApi);
};

/**
 * Obtiene los lotes distintos de un artículo que hay dentro de una caja concreta.
 * Útil cuando la caja no tiene lote_id propio (caja multiproducto o multilote).
 * Retorna array vacío si el artículo no está en esa caja.
 */
export const getLotesDeArticuloEnCaja = async (
    ubicacionId: string,
    articuloId: string,
    cajaId: string,
): Promise<string[]> => {
    const desglose = await getStockDesgloseCaja(ubicacionId, articuloId);
    if (!desglose) return [];
    return desglose
        .filter((item) => item.cajaId === cajaId && item.loteId !== null && item.cantidad > 0)
        .map((item) => item.loteId as string);
};
// Envío por agencia

const urlEnvioAgencia = "/almacen/envio_agencia";

/** Fecha local (no UTC) en ISO, para que el día no cambie según la zona horaria. */
const fechaLocalIso = (fecha: Date): string => {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${fecha.getFullYear()}-${mes}-${dia}`;
};

export const envioAgenciaAApi = (envio: NuevoEnvioAgencia) => ({
    albaran_id: envio.albaranId,
    agencia_id: envio.agenciaId,
    servicio: envio.servicio,
    bultos: Number(envio.bultos),
    kilos: Number(envio.kilos),
    fecha_recogida: fechaLocalIso(new Date(envio.fechaRecogida)),
    observaciones: envio.observaciones || null,
});

export const getAgenciasEnvio: GetAgenciasEnvio = async () => {
    const respuesta = await RestAPI.get<{ datos: AgenciaEnvio[] }>(`${urlEnvioAgencia}/agencias`);
    return respuesta.datos;
};

export const postEnvioAgencia: PostEnvioAgencia = async (ordenId, envio) => {
    const respuesta = await RestAPI.post(
        `${baseUrl}/${ordenId}/envio_agencia`,
        envioAgenciaAApi(envio),
        tAlmacen("orden.errorAlGenerarElEnvioPor"),
    ) as unknown as { albaran_id: string; agencia_id: string; numero_tracking: string };
    return {
        albaranId: String(respuesta.albaran_id),
        agenciaId: respuesta.agencia_id,
        numeroTracking: respuesta.numero_tracking,
    };
};

export const getEtiquetaEnvio: GetEtiquetaEnvio = async (albaranId) =>
    RestAPI.blob(`${urlEnvioAgencia}/${albaranId}/etiqueta`, tAlmacen("orden.errorAlObtenerLaEtiquetaDel"));

export interface RecorridoOrdenApi {
    orden_id: string;
    estado?: string;
    calculo?: "DISTANCIA" | "FORMULA";
    motivo?: MotivoRecorridoFormula | null;
    metros?: number | null;
    inicio_ubicacion_id?: string | null;
    fin_ubicacion_id?: string | null;
    modulos_recorridos: number;
    pasillos_cruzados: number;
    paradas: {
        secuencia: number;
        ubicacion_id: string;
        ubicacion: string;
        zona?: string | null;
        pasillo?: string | null;
        modulo?: number | null;
        nivel?: number | null;
        hueco?: number | null;
        accion?: AccionParada;
        lineas: { linea_id: string; sku: string; pendiente: number }[];
    }[];
}

export const recorridoOrdenDesdeApi = (r: RecorridoOrdenApi): RecorridoOrden => ({
    ordenId: r.orden_id,
    estado: r.estado ?? "",
    calculo: r.calculo ?? "FORMULA",
    motivo: r.motivo ?? null,
    metros: r.metros ?? null,
    inicioUbicacionId: r.inicio_ubicacion_id ?? null,
    finUbicacionId: r.fin_ubicacion_id ?? null,
    modulosRecorridos: r.modulos_recorridos,
    pasillosCruzados: r.pasillos_cruzados,
    paradas: r.paradas.map((p) => ({
        secuencia: p.secuencia,
        ubicacionId: p.ubicacion_id,
        ubicacion: p.ubicacion,
        zona: p.zona ?? null,
        pasillo: p.pasillo ?? null,
        modulo: p.modulo ?? null,
        nivel: p.nivel ?? null,
        hueco: p.hueco ?? null,
        accion: p.accion ?? "RECOGER",
        lineas: p.lineas.map((l) => ({
            lineaId: String(l.linea_id),
            sku: l.sku,
            pendiente: l.pendiente,
        })),
    })),
});

export const getRecorridoOrden: GetRecorridoOrden = async (id) => {
    const respuesta = await RestAPI.get<{ datos: RecorridoOrdenApi }>(`${baseUrl}/${id}/recorrido`);
    return recorridoOrdenDesdeApi(respuesta.datos);
};
