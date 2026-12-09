import { Criteria, Entidad, Filtro, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export type EstadoPlanProduccion = 'Abierto' | 'Cerrado';

/**
 * Entidad ligera para el maestro (listado de planes).
 * Las fechas son strings 'YYYY-MM-DD', tal como las devuelve la API.
 */
export interface ItemPlanProduccion extends Entidad {
    id: string;
    descripcion: string;
    fecha: string;
    fechaSolicitada: string | null;
    fechaProveedor: string | null;
    estado: EstadoPlanProduccion;
    cantidad: number;
    /** Código y nombre de los proveedores de sus líneas (separados por " | " si hay varios). */
    codigoProveedor: string | null;
    proveedor: string | null;
    /** Pedidos de compra vinculados al plan, del más antiguo al más reciente. */
    pedidos: PedidoPlan[];
}

/** Pedido de compra creado desde un plan. */
export interface PedidoPlan {
    id: string;
    codigo: string;
}

/**
 * Cabecera editable del plan. Proveedor, almacén y fecha de entrega son el valor
 * común de todas las líneas (null si difieren o no hay líneas) y al guardarlos
 * se aplican a todas ellas.
 */
export interface CabeceraPlanProduccion extends ItemPlanProduccion {
    observaciones: string;
    proveedorId: string | null;
    nombreProveedor: string | null;
    almacenId: string | null;
    nombreAlmacen: string | null;
    fechaEntrega: string | null;
}

/** Una talla de la referencia de una línea, con su cantidad (0 si no se pidió). */
export interface TallaLinea {
    talla: string;
    descripcion: string;
    grupo: string;
    orden: number | null;
    barcode: string;
    color: string;
    cantidad: number;
}

/** Línea de la rejilla: una referencia con sus tallas. `id` es undefined si es nueva. */
export interface LineaPlanProduccion {
    id?: string;
    referencia: string;
    descripcion: string;
    proveedorId: string | null;
    nombreProveedor: string | null;
    almacenId: string | null;
    nombreAlmacen: string | null;
    fechaEntrega: string | null;
    /**
     * Pedido de proveedor del plan en el que está la referencia (solo lectura; no se
     * guarda con la rejilla ni se importa al pegar). Si está en varios, el primero y
     * todos los códigos separados por comas.
     */
    pedidoId: string | null;
    codigoPedido: string | null;
    tallas: TallaLinea[];
}

export type TallaArticulo = Omit<TallaLinea, 'cantidad'>;

/** Respuesta de `talla_articulo`: una referencia con todas sus tallas. */
export interface ArticuloTallas {
    referencia: string;
    descripcion: string;
    tallas: TallaArticulo[];
    /** Porcentaje por talla del escandallo propio del artículo; null o ausente si no lo tiene. */
    escandallo?: Record<string, number> | null;
    /** Proveedor por defecto del artículo; null o ausente si no tiene. */
    proveedorId?: string | null;
    nombreProveedor?: string | null;
}

export interface PlanProduccion {
    cabecera: CabeceraPlanProduccion;
    lineas: LineaPlanProduccion[];
}

/** Destino común que heredan las líneas nuevas. */
export interface DestinoLineas {
    proveedorId: string | null;
    nombreProveedor: string | null;
    almacenId: string | null;
    nombreAlmacen: string | null;
    fechaEntrega: string | null;
}

export interface NuevoPlanProduccion extends Modelo {
    id: string;
    descripcion: string;
    fecha: string;
    fechaSolicitada: string;
    fechaProveedor: string;
    observaciones?: string;
    /** Proveedor y almacén destino de las primeras líneas: el plan no los guarda hasta tener líneas. */
    proveedorId?: string | null;
    nombreProveedor?: string | null;
    almacenId?: string;
    nombreAlmacen?: string | null;
}

/** Plan recién creado (o copiado) y el destino que heredarán sus primeras líneas. */
export interface PlanConDestino {
    id: string;
    destino: DestinoLineas;
}

/** Pedido de proveedor creado desde la rejilla. */
export interface PedidoCreado {
    id: string;
    codigo: string;
}

export interface CambiosPlanProduccion {
    descripcion?: string;
    fecha?: string;
    fechaSolicitada?: string | null;
    fechaProveedor?: string | null;
    estado?: EstadoPlanProduccion;
    observaciones?: string;
    proveedorId?: string | null;
    almacenId?: string | null;
    fechaEntrega?: string | null;
}

export type GetPlanProduccion = (id: string) => Promise<PlanProduccion>;
export type GetPlanesProduccion = (criteria: Criteria) => RespuestaLista<ItemPlanProduccion>;
export type PostPlanProduccion = (nuevo: NuevoPlanProduccion) => Promise<string>;
export type PatchPlanProduccion = (id: string, cambios: CambiosPlanProduccion) => Promise<void>;
export type PatchLineasPlanProduccion = (id: string, lineas: LineaPlanProduccion[]) => Promise<void>;
export type DeletePlanProduccion = (id: string) => Promise<void>;
export type GetTallasArticulo = (referencias: string[]) => Promise<ArticuloTallas[]>;
/** Almacén elegible como destino del plan; `codigoIdl`/`nombreIdl` si está asignado de IDL. */
export interface AlmacenDestino {
    id: string;
    nombre: string;
    codigoIdl: string | null;
    nombreIdl: string | null;
}

export type GetAlmacenesDestino = () => Promise<AlmacenDestino[]>;

/** Proveedor elegible para el plan, con la fecha de su último plan de producción. */
export interface ProveedorPlan {
    id: string;
    nombre: string;
    ultimoPlan: string | null;
    planes: number;
}

export type GetProveedoresPlan = () => Promise<ProveedorPlan[]>;

/** Totales de un conjunto de planes (los seleccionados o los que cumplen los filtros). */
export interface ResumenPlanes {
    planes: number;
    abiertos: number;
    cerrados: number;
    referencias: number;
    unidades: number;
    unidadesPedidas: number;
    unidadesRecibidas: number;
    pedidos: number;
    proveedores: number;
}

/** Con `ids`, el resumen de esos planes; si no, el de los que cumplen `filtro`. */
export type GetResumenPlanes = (filtro: Filtro, ids?: string[]) => Promise<ResumenPlanes>;
export type GetSiguienteReferencia = (referencia: string) => Promise<string | null>;
export type PostPedidoPlanProduccion = (id: string, lineaIds: string[]) => Promise<PedidoCreado>;
/** Excel (hoja de propuesta de pedido) o PDF (informe con el mismo contenido). */
export type FormatoExportacion = "xlsx" | "pdf";

export type ExportarPlanesProduccion = (ids: string[], formato?: FormatoExportacion) => Promise<Blob>;
