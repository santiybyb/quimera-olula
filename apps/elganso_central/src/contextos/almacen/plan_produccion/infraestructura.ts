import { getAlmacen } from "#/almacen/almacen/infraestructura.ts";
import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { criteriaQuery } from "@olula/lib/infraestructura.ts";
import ApiUrls from "../comun/urls.ts";
import {
    ArticuloTallas, CabeceraPlanProduccion, CambiosPlanProduccion, DeletePlanProduccion,
    EstadoPlanProduccion, ExportarPlanesProduccion, GetAlmacenesDestino, GetPlanesProduccion, GetProveedoresPlan, GetPlanProduccion, GetResumenPlanes, ResumenPlanes,
    GetSiguienteReferencia, GetTallasArticulo, ItemPlanProduccion, LineaPlanProduccion,
    PatchLineasPlanProduccion, PatchPlanProduccion, PedidoCreado, PlanProduccion,
    PostPedidoPlanProduccion, PostPlanProduccion, TallaArticulo, TallaLinea,
} from "./diseño.ts";

const urls = new ApiUrls();
const baseUrl = urls.PLAN_PRODUCCION;

interface TallaArticuloApi {
    talla: string;
    descripcion: string;
    grupo: string | null;
    orden: number | null;
    barcode: string | null;
    color: string | null;
    porcentaje?: number | null;
}

interface TallaLineaApi extends TallaArticuloApi {
    cantidad: number;
}

interface LineaApi {
    id: string;
    referencia: string;
    descripcion: string;
    proveedor_id: string | null;
    nombre_proveedor: string | null;
    almacen_id: string | null;
    nombre_almacen: string | null;
    fecha_entrega: string | null;
    pedido_id: string | null;
    codigo_pedido: string | null;
    cantidad: number;
    tallas: TallaLineaApi[];
}

interface ItemPlanApi {
    id: string;
    descripcion: string;
    fecha: string;
    fecha_solicitada: string | null;
    fecha_proveedor: string | null;
    estado: EstadoPlanProduccion;
    cantidad: number;
    codigo_proveedor?: string | null;
    proveedor?: string | null;
    pedidos?: { id: string; codigo: string }[];
}

interface PlanApi extends ItemPlanApi {
    observaciones: string | null;
    proveedor_id: string | null;
    nombre_proveedor: string | null;
    almacen_id: string | null;
    nombre_almacen: string | null;
    fecha_entrega: string | null;
    lineas: LineaApi[];
}

interface ArticuloTallasApi {
    referencia: string;
    descripcion: string;
    proveedor_id?: string | null;
    nombre_proveedor?: string | null;
    tallas: TallaArticuloApi[];
}

const tallaArticuloDesdeApi = (t: TallaArticuloApi): TallaArticulo => ({
    talla: t.talla,
    descripcion: t.descripcion,
    grupo: t.grupo ?? "",
    orden: t.orden ?? null,
    barcode: t.barcode ?? "",
    color: t.color ?? "",
});

const tallaLineaDesdeApi = (t: TallaLineaApi): TallaLinea => ({
    ...tallaArticuloDesdeApi(t),
    cantidad: t.cantidad,
});

const lineaDesdeApi = (l: LineaApi): LineaPlanProduccion => ({
    id: l.id,
    referencia: l.referencia,
    descripcion: l.descripcion,
    proveedorId: l.proveedor_id,
    nombreProveedor: l.nombre_proveedor,
    almacenId: l.almacen_id,
    nombreAlmacen: l.nombre_almacen,
    fechaEntrega: l.fecha_entrega,
    pedidoId: l.pedido_id ?? null,
    codigoPedido: l.codigo_pedido ?? null,
    tallas: l.tallas.map(tallaLineaDesdeApi),
});

export const itemPlanDesdeApi = (p: ItemPlanApi): ItemPlanProduccion => ({
    id: p.id,
    descripcion: p.descripcion,
    fecha: p.fecha,
    fechaSolicitada: p.fecha_solicitada,
    fechaProveedor: p.fecha_proveedor,
    estado: p.estado,
    cantidad: p.cantidad,
    codigoProveedor: p.codigo_proveedor ?? null,
    proveedor: p.proveedor ?? null,
    pedidos: (p.pedidos ?? []).map((pedido) => ({ id: String(pedido.id), codigo: pedido.codigo })),
});

export const planDesdeApi = (p: PlanApi): PlanProduccion => {
    const cabecera: CabeceraPlanProduccion = {
        ...itemPlanDesdeApi(p),
        observaciones: p.observaciones ?? "",
        proveedorId: p.proveedor_id,
        nombreProveedor: p.nombre_proveedor,
        almacenId: p.almacen_id,
        nombreAlmacen: p.nombre_almacen,
        fechaEntrega: p.fecha_entrega,
    };
    return { cabecera, lineas: p.lineas.map(lineaDesdeApi) };
};

/** El escandallo propio solo si todas las tallas tienen porcentaje. */
const escandalloDesdeApi = (tallas: TallaArticuloApi[]): Record<string, number> | null =>
    tallas.length > 0 && tallas.every((t) => t.porcentaje != null)
        ? Object.fromEntries(tallas.map((t) => [t.talla, Number(t.porcentaje)]))
        : null;

const articuloDesdeApi = (a: ArticuloTallasApi): ArticuloTallas => ({
    referencia: a.referencia,
    descripcion: a.descripcion,
    tallas: a.tallas.map(tallaArticuloDesdeApi),
    escandallo: escandalloDesdeApi(a.tallas),
    proveedorId: a.proveedor_id ?? null,
    nombreProveedor: a.nombre_proveedor ?? null,
});

const nuloSiVacio = (v: string | null | undefined) => (v ? v : null);

const cambiosAApi = (c: CambiosPlanProduccion): Record<string, unknown> => {
    const api: Record<string, unknown> = {};
    if (c.descripcion !== undefined) api.descripcion = c.descripcion;
    if (c.fecha !== undefined) api.fecha = c.fecha;
    if (c.fechaSolicitada !== undefined) api.fecha_solicitada = nuloSiVacio(c.fechaSolicitada);
    if (c.fechaProveedor !== undefined) api.fecha_proveedor = nuloSiVacio(c.fechaProveedor);
    if (c.estado !== undefined) api.estado = c.estado;
    if (c.observaciones !== undefined) api.observaciones = c.observaciones;
    if (c.proveedorId !== undefined) api.proveedor_id = nuloSiVacio(c.proveedorId);
    if (c.almacenId !== undefined) api.almacen_id = nuloSiVacio(c.almacenId);
    if (c.fechaEntrega !== undefined) api.fecha_entrega = nuloSiVacio(c.fechaEntrega);
    return api;
};

/** Convierte la rejilla al cuerpo de `PATCH /lineas` (solo tallas con cantidad > 0). */
export const lineasAApi = (lineas: LineaPlanProduccion[]) => ({
    lineas: lineas.map((l) => ({
        ...(l.id ? { id: l.id } : {}),
        referencia: l.referencia,
        descripcion: l.descripcion,
        ...(l.proveedorId ? { proveedor_id: l.proveedorId } : {}),
        ...(l.almacenId ? { almacen_id: l.almacenId } : {}),
        ...(l.fechaEntrega ? { fecha_entrega: l.fechaEntrega } : {}),
        cantidades: Object.fromEntries(
            l.tallas.filter((t) => t.cantidad > 0).map((t) => [t.talla, t.cantidad])
        ),
    })),
});

export const getPlanProduccion: GetPlanProduccion = async (id) => {
    const r = await RestAPI.get<{ datos: PlanApi }>(`${baseUrl}/${id}`);
    return planDesdeApi(r.datos);
};

export const getPlanesProduccion: GetPlanesProduccion = async (criteria) => {
    const q = criteriaQuery(criteria.filtro, criteria.orden, criteria.paginacion);
    const r = await RestAPI.get<{ datos: ItemPlanApi[]; total: number }>(`${baseUrl}${q}`);
    return { datos: r.datos.map(itemPlanDesdeApi), total: r.total };
};

export const postPlanProduccion: PostPlanProduccion = async (nuevo) => {
    const respuesta = await RestAPI.post(
        baseUrl,
        {
            id: nuevo.id,
            descripcion: nuevo.descripcion,
            fecha: nuevo.fecha,
            fecha_solicitada: nuloSiVacio(nuevo.fechaSolicitada),
            fecha_proveedor: nuloSiVacio(nuevo.fechaProveedor),
            ...(nuevo.observaciones ? { observaciones: nuevo.observaciones } : {}),
        },
        "Error al crear el plan de producción"
    );
    return respuesta.id;
};

export const patchPlanProduccion: PatchPlanProduccion = async (id, cambios) => {
    await RestAPI.patch(`${baseUrl}/${id}`, cambiosAApi(cambios), "Error al guardar el plan de producción");
};

export const patchLineasPlanProduccion: PatchLineasPlanProduccion = async (id, lineas) => {
    await RestAPI.patch(`${baseUrl}/${id}/lineas`, lineasAApi(lineas), "Error al guardar la rejilla");
};

export const deletePlanProduccion: DeletePlanProduccion = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, "Error al borrar el plan de producción");
};

const REFERENCIAS_POR_PETICION = 100;

export const getTallasArticulo: GetTallasArticulo = async (referencias) => {
    const articulos: ArticuloTallas[] = [];
    for (let i = 0; i < referencias.length; i += REFERENCIAS_POR_PETICION) {
        const lote = referencias.slice(i, i + REFERENCIAS_POR_PETICION);
        const r = await RestAPI.get<{ datos: ArticuloTallasApi[] }>(
            `${urls.TALLA_ARTICULO}?referencias=${encodeURIComponent(lote.join(","))}`
        );
        articulos.push(...r.datos.map(articuloDesdeApi));
    }
    return articulos;
};

export const getSiguienteReferencia: GetSiguienteReferencia = async (referencia) => {
    const r = await RestAPI.get<{ datos: string | null }>(
        `${urls.TALLA_ARTICULO}/siguiente?referencia=${encodeURIComponent(referencia)}`
    );
    return r.datos;
};

export const postPedidoPlanProduccion: PostPedidoPlanProduccion = async (id, lineaIds) => {
    // El servidor responde { id, codigo } del pedido creado.
    const r = await RestAPI.post(`${baseUrl}/${id}/pedido`, { lineas: lineaIds }, "Error al crear el pedido");
    return r as unknown as PedidoCreado;
};

export const exportarPlanesProduccion: ExportarPlanesProduccion = (ids, formato = "xlsx") =>
    RestAPI.postBlob(`${baseUrl}/exportar`, { ids, formato }, "Error al exportar los planes");

/** Nombre de un almacén para mostrarlo en la cabecera; null si no se puede leer. */
export const getNombreAlmacen = async (id: string): Promise<string | null> => {
    try {
        return (await getAlmacen(id)).nombre;
    } catch {
        return null;
    }
};

interface AlmacenDestinoApi {
    id: string;
    nombre: string;
    codigo_idl: string | null;
    nombre_idl: string | null;
}

/** Almacenes no obsoletos, primero los asignados de IDL (los ordena el servidor). */
export const getAlmacenesDestino: GetAlmacenesDestino = async () => {
    const r = await RestAPI.get<{ datos: AlmacenDestinoApi[] }>(urls.ALMACEN_DESTINO_PLAN);
    return r.datos.map((a) => ({
        id: a.id, nombre: a.nombre, codigoIdl: a.codigo_idl ?? null, nombreIdl: a.nombre_idl ?? null,
    }));
};

interface ProveedorPlanApi {
    id: string;
    nombre: string;
    ultimo_plan: string | null;
    planes: number;
}

/** Proveedores no dados de baja, primero los de planes más recientes (los ordena el servidor). */
export const getProveedoresPlan: GetProveedoresPlan = async () => {
    const r = await RestAPI.get<{ datos: ProveedorPlanApi[] }>(urls.PROVEEDOR_PLAN);
    return r.datos.map((p) => ({ id: p.id, nombre: p.nombre, ultimoPlan: p.ultimo_plan ?? null, planes: p.planes ?? 0 }));
};

type ResumenPlanesApi = {
    planes: number;
    abiertos: number;
    cerrados: number;
    referencias: number;
    unidades: number;
    unidades_pedidas: number;
    unidades_recibidas: number;
    pedidos: number;
    proveedores: number;
};

export const resumenPlanesDesdeApi = (r: ResumenPlanesApi): ResumenPlanes => ({
    planes: r.planes,
    abiertos: r.abiertos,
    cerrados: r.cerrados,
    referencias: r.referencias,
    unidades: r.unidades,
    unidadesPedidas: r.unidades_pedidas,
    unidadesRecibidas: r.unidades_recibidas,
    pedidos: r.pedidos,
    proveedores: r.proveedores,
});

export const getResumenPlanes: GetResumenPlanes = async (filtro, ids) => {
    const q = ids ? `?ids=${encodeURIComponent(ids.join(","))}` : criteriaQuery(filtro);
    const r = await RestAPI.get<{ datos: ResumenPlanesApi }>(`${urls.RESUMEN_PLAN}${q}`);
    return resumenPlanesDesdeApi(r.datos);
};
