import { RestAPI } from "@olula/lib/api/rest_api.ts";
import {
    DireccionPedidoTienda,
    DocumentoPedidoTienda,
    EstadoPedidoTienda,
    GetPedidosTienda,
    GetPedidoTienda,
    ItemPedidoTienda,
    LineaPedidoTienda,
    PedidoTienda,
} from "./diseño.ts";
import { criteriaPedidos } from "./dominio.ts";

const baseUrl = "/tienda_admin/pedido";

export interface ItemPedidoApi {
    id: number;
    website_id: number;
    estado: EstadoPedidoTienda;
    fecha: string | null;
    comprador: string | null;
    email: string | null;
    total: number;
    divisa: string;
    forma_pago: string | null;
    forma_envio: string | null;
    documento: DocumentoPedidoTienda | null;
    error: string | null;
}

export interface LineaPedidoApi {
    id: number;
    referencia: string;
    descripcion: string;
    cantidad: number;
    precio: number;
    total: number;
}

export interface PedidoApi extends ItemPedidoApi {
    telefono: string | null;
    id_fiscal: string | null;
    direccion_facturacion: DireccionPedidoTienda | null;
    direccion_envio: DireccionPedidoTienda | null;
    dedicatoria: string | null;
    neto: number;
    total_iva: number;
    lineas: LineaPedidoApi[];
}

export const itemPedidoDesdeApi = (p: ItemPedidoApi): ItemPedidoTienda => ({
    id: String(p.id),
    websiteId: p.website_id,
    estado: p.estado,
    fecha: p.fecha,
    comprador: p.comprador,
    email: p.email,
    total: p.total,
    divisa: p.divisa,
    formaPago: p.forma_pago,
    formaEnvio: p.forma_envio,
    documento: p.documento,
    error: p.error,
});

const lineaPedidoDesdeApi = (l: LineaPedidoApi): LineaPedidoTienda => ({
    id: String(l.id),
    referencia: l.referencia,
    descripcion: l.descripcion,
    cantidad: l.cantidad,
    precio: l.precio,
    total: l.total,
});

export const pedidoDesdeApi = (p: PedidoApi): PedidoTienda => ({
    ...itemPedidoDesdeApi(p),
    telefono: p.telefono,
    idFiscal: p.id_fiscal,
    direccionFacturacion: p.direccion_facturacion,
    direccionEnvio: p.direccion_envio,
    dedicatoria: p.dedicatoria,
    neto: p.neto,
    totalIva: p.total_iva,
    lineas: p.lineas.map(lineaPedidoDesdeApi),
});

export const getPedidosTienda: GetPedidosTienda = async (filtros, criteria) =>
    RestAPI.getQuery<ItemPedidoTienda, ItemPedidoApi>(
        baseUrl,
        criteriaPedidos(filtros, criteria),
        itemPedidoDesdeApi,
        "Error al cargar los pedidos de la tienda",
    );

export const getPedidoTienda: GetPedidoTienda = async (id) =>
    RestAPI.getItem<PedidoTienda, PedidoApi>(
        `${baseUrl}/${id}`,
        pedidoDesdeApi,
        "Error al cargar el pedido de la tienda",
    );
