import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { criteriaQuery } from "@olula/lib/infraestructura.ts";
import { NOMBRES_FUNCION_AGENCIA } from "./dominio.ts";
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
    DatosEnvioAlbaran,
    DestinatarioEnvio,
    GetAgenciasEnvio,
    GetDatosEnvio,
    FuncionAgencia,
    GetLineasEnvio,
    GetSeguimientoEnvio,
    GetEtiquetaEnvio,
    GetManifiestoEnvios,
    LineaEnvio,
    NuevoEnvioAgencia,
    PasoSeguimientoEnvio,
    PostAnularEnvio,
    PostConfirmarEnvio,
    PostEnvioAgencia,
    SeguimientoEnvio,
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
    estado_envio?: string | null;
    recogida?: { numero: string; estado: string | null } | null;
    permite_confirmar_envio?: boolean;
    permite_anular_envio?: boolean;
    url_seguimiento?: string | null;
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
    ...(api.numero_tracking && api.estado_envio ? { estadoEnvio: api.estado_envio } : {}),
    ...(api.numero_tracking && api.recogida ? { recogida: api.recogida } : {}),
    ...(api.numero_tracking
        ? {
            permiteConfirmarEnvio: api.permite_confirmar_envio ?? false,
            permiteAnularEnvio: api.permite_anular_envio ?? false,
        }
        : {}),
    ...(api.numero_tracking && api.url_seguimiento ? { urlSeguimiento: api.url_seguimiento } : {}),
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
    tieneCajas: api.tiene_cajas ?? false,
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
        tAlmacen("orden.errorAlImprimirLasEtiquetas"),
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

interface AgenciaEnvioApi {
    codigo: string;
    nombre: string;
    servicios: { codigo: string; descripcion: string }[];
    servicio_por_defecto?: string | null;
    posiciones_etiqueta?: { codigo: number; descripcion: string }[];
    permite_crear_recogida?: boolean;
    permite_manifiesto?: boolean;
    permite_lineas?: boolean;
    tipos_pale?: string[];
    direccion_etiqueta?: { lineas: number; caracteres: number } | null;
    funciones?: string[];
}

interface DestinatarioEnvioApi {
    nombre: string;
    nif: string | null;
    tipo_via: string | null;
    via: string;
    numero: string | null;
    otros: string | null;
    cod_postal: string | null;
    ciudad: string;
    provincia: string | null;
    cod_pais_iso: string | null;
    contacto: string | null;
    telefono: string | null;
    email: string | null;
}

export const agenciaEnvioDesdeApi = (a: AgenciaEnvioApi): AgenciaEnvio => ({
    codigo: a.codigo,
    nombre: a.nombre,
    servicios: a.servicios,
    servicioPorDefecto: a.servicio_por_defecto ?? null,
    posicionesEtiqueta: a.posiciones_etiqueta ?? [],
    permiteCrearRecogida: a.permite_crear_recogida ?? false,
    permiteManifiesto: a.permite_manifiesto ?? false,
    permiteLineas: a.permite_lineas ?? false,
    tiposPale: a.tipos_pale ?? [],
    direccionEtiqueta: a.direccion_etiqueta ?? null,
    // Solo las que este frontend sabe hacer.
    funciones: (a.funciones ?? []).filter((f): f is FuncionAgencia => f in NOMBRES_FUNCION_AGENCIA),
});

interface MercanciaPeligrosaEnvioApi {
    tipo: string | null;
    numero_un: string | null;
    clase: string | null;
    sustancia: string | null;
    embalaje: string | null;
    medioambiente: boolean;
    categoria_transporte: string | null;
    punto_inflamacion: string | null;
    grupo_embalaje: string | null;
    capacidad: number | null;
}

interface LineaEnvioApi {
    contenido: string;
    etiquetas: number;
    bultos: number;
    embalaje: string;
    largo: number;
    ancho: number;
    alto: number;
    kilos: number;
    posicion_pale: number;
    adr: MercanciaPeligrosaEnvioApi | null;
}

export const lineaEnvioDesdeApi = (l: LineaEnvioApi): LineaEnvio => ({
    contenido: l.contenido ?? "",
    etiquetas: Number(l.etiquetas),
    bultos: Number(l.bultos),
    embalaje: l.embalaje ?? "",
    largo: Number(l.largo),
    ancho: Number(l.ancho),
    alto: Number(l.alto),
    kilos: Number(l.kilos),
    posicionPale: Number(l.posicion_pale ?? 1),
    adr: l.adr
        ? {
            tipo: l.adr.tipo, numeroUn: l.adr.numero_un, clase: l.adr.clase,
            sustancia: l.adr.sustancia, embalaje: l.adr.embalaje,
            medioambiente: !!l.adr.medioambiente,
            categoriaTransporte: l.adr.categoria_transporte,
            puntoInflamacion: l.adr.punto_inflamacion,
            grupoEmbalaje: l.adr.grupo_embalaje, capacidad: l.adr.capacidad,
        }
        : null,
});

export const lineaEnvioAApi = (l: LineaEnvio): LineaEnvioApi => ({
    contenido: l.contenido,
    etiquetas: l.etiquetas,
    bultos: l.bultos,
    embalaje: l.embalaje,
    largo: l.largo,
    ancho: l.ancho,
    alto: l.alto,
    kilos: l.kilos,
    posicion_pale: l.posicionPale,
    adr: l.adr
        ? {
            tipo: l.adr.tipo, numero_un: l.adr.numeroUn, clase: l.adr.clase,
            sustancia: l.adr.sustancia, embalaje: l.adr.embalaje,
            medioambiente: l.adr.medioambiente,
            categoria_transporte: l.adr.categoriaTransporte,
            punto_inflamacion: l.adr.puntoInflamacion,
            grupo_embalaje: l.adr.grupoEmbalaje, capacidad: l.adr.capacidad,
        }
        : null,
});

export const getLineasEnvio: GetLineasEnvio = async (albaranId, agenciaId) => {
    const respuesta = await RestAPI.get<{ datos: LineaEnvioApi[] }>(
        `${urlEnvioAgencia}/${albaranId}/lineas/${agenciaId}`);
    return respuesta.datos.map(lineaEnvioDesdeApi);
};

export const destinatarioEnvioDesdeApi = (d: DestinatarioEnvioApi): DestinatarioEnvio => ({
    nombre: d.nombre ?? "",
    nif: d.nif ?? "",
    tipoVia: d.tipo_via ?? "",
    via: d.via ?? "",
    numero: d.numero ?? "",
    otros: d.otros ?? "",
    codPostal: d.cod_postal ?? "",
    ciudad: d.ciudad ?? "",
    provincia: d.provincia ?? "",
    codPaisIso: d.cod_pais_iso ?? "",
    contacto: d.contacto ?? "",
    telefono: d.telefono ?? "",
    email: d.email ?? "",
});

const textoONulo = (texto: string): string | null => texto.trim() || null;

const destinatarioEnvioAApi = (envio: NuevoEnvioAgencia): DestinatarioEnvioApi => ({
    nombre: envio.destNombre.trim(),
    nif: textoONulo(envio.destNif),
    tipo_via: textoONulo(envio.destTipoVia),
    via: envio.destVia.trim(),
    numero: textoONulo(envio.destNumero),
    otros: textoONulo(envio.destOtros),
    cod_postal: textoONulo(envio.destCodPostal),
    ciudad: envio.destCiudad.trim(),
    provincia: textoONulo(envio.destProvincia),
    cod_pais_iso: textoONulo(envio.destCodPaisIso.toUpperCase()),
    contacto: textoONulo(envio.destContacto),
    telefono: textoONulo(envio.destTelefono),
    email: textoONulo(envio.destEmail),
});

/** `lineas`: las de la tabla (agencias con líneas); `conPales`: si la agencia agrupa en palés. */
export const envioAgenciaAApi = (
    envio: NuevoEnvioAgencia,
    { lineas = [], conPales = false }: { lineas?: LineaEnvio[]; conPales?: boolean } = {},
) => ({
    albaran_id: envio.albaranId,
    agencia_id: envio.agenciaId,
    servicio: envio.servicio,
    bultos: Number(envio.bultos),
    kilos: Number(envio.kilos),
    fecha_recogida: fechaLocalIso(new Date(envio.fechaRecogida)),
    observaciones: envio.observaciones || null,
    posicion_etiqueta: envio.posicionEtiqueta ? Number(envio.posicionEtiqueta) : null,
    crear_recogida: envio.crearRecogida,
    destinatario: destinatarioEnvioAApi(envio),
    lineas: lineas.length > 0 ? lineas.map(lineaEnvioAApi) : null,
    pales: conPales && envio.agrupadoEnPales
        ? { tipo: envio.tipoPale, numero: Number(envio.numPales) }
        : null,
});

export const getAgenciasEnvio: GetAgenciasEnvio = async () => {
    const respuesta = await RestAPI.get<{ datos: AgenciaEnvioApi[] }>(`${urlEnvioAgencia}/agencias`);
    return respuesta.datos.map(agenciaEnvioDesdeApi);
};

interface DatosEnvioApi {
    destinatario: DestinatarioEnvioApi;
    bultos: number | null;
    kilos: number | null;
}

export const datosEnvioDesdeApi = (d: DatosEnvioApi): DatosEnvioAlbaran => ({
    destinatario: destinatarioEnvioDesdeApi(d.destinatario),
    bultos: d.bultos ?? null,
    kilos: d.kilos ?? null,
});

interface PasoSeguimientoEnvioApi {
    momento: string | null;
    codigo: string | null;
    descripcion: string;
    incidencia: string | null;
}

interface SeguimientoEnvioApi {
    agencia: string;
    numero_tracking: string;
    estados: PasoSeguimientoEnvioApi[];
    recogida: { numero: string; situaciones: PasoSeguimientoEnvioApi[] } | null;
    errores: string[];
    url_seguimiento?: string | null;
}

const pasoSeguimientoDesdeApi = (p: PasoSeguimientoEnvioApi): PasoSeguimientoEnvio => ({
    momento: p.momento ? new Date(p.momento) : null,
    codigo: p.codigo ?? null,
    descripcion: p.descripcion ?? "",
    incidencia: p.incidencia ?? null,
});

export const seguimientoEnvioDesdeApi = (s: SeguimientoEnvioApi): SeguimientoEnvio => ({
    agencia: s.agencia,
    numeroTracking: s.numero_tracking,
    estados: (s.estados ?? []).map(pasoSeguimientoDesdeApi),
    recogida: s.recogida
        ? { numero: s.recogida.numero, situaciones: (s.recogida.situaciones ?? []).map(pasoSeguimientoDesdeApi) }
        : null,
    errores: s.errores ?? [],
    urlSeguimiento: s.url_seguimiento ?? null,
});

export const getSeguimientoEnvio: GetSeguimientoEnvio = async (albaranId) => {
    const respuesta = await RestAPI.get<{ datos: SeguimientoEnvioApi }>(
        `${urlEnvioAgencia}/${albaranId}/seguimiento`);
    return seguimientoEnvioDesdeApi(respuesta.datos);
};

export const getDatosEnvio: GetDatosEnvio = async (albaranId) => {
    const respuesta = await RestAPI.get<{ datos: DatosEnvioApi }>(
        `${urlEnvioAgencia}/${albaranId}/datos_envio`);
    return datosEnvioDesdeApi(respuesta.datos);
};

export const postConfirmarEnvio: PostConfirmarEnvio = async (albaranId) => {
    await RestAPI.post(`${urlEnvioAgencia}/${albaranId}/confirmar`, {},
        "Error al confirmar el envío a la agencia");
};

export const postAnularEnvio: PostAnularEnvio = async (albaranId) => {
    await RestAPI.post(`${urlEnvioAgencia}/${albaranId}/anular`, {},
        "Error al anular el envío en la agencia");
};

export const postEnvioAgencia: PostEnvioAgencia = async (ordenId, envio, opciones) => {
    const respuesta = await RestAPI.post(
        `${baseUrl}/${ordenId}/envio_agencia`,
        envioAgenciaAApi(envio, opciones),
        tAlmacen("orden.errorAlGenerarElEnvioPor"),
    ) as unknown as { albaran_id: string; agencia_id: string; numero_tracking: string };
    return {
        albaranId: String(respuesta.albaran_id),
        agenciaId: respuesta.agencia_id,
        numeroTracking: respuesta.numero_tracking,
    };
};

export const getManifiestoEnvios: GetManifiestoEnvios = async (agenciaId, fecha) =>
    RestAPI.blob(
        `${urlEnvioAgencia}/manifiesto/${agenciaId}?fecha=${fechaLocalIso(new Date(fecha))}`,
        "Error al obtener el manifiesto de envíos",
    );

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
