import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { criteriaQuery } from "@olula/lib/infraestructura.ts";
import { GetInfoLineasPedidoCompra, GetPedido, GetPedidos, ItemPedidoCompra, LineaNuevaEntradaDesdePedido, LineaPedidoCompra, NuevaEntradaDesdePedido, PedidoCompra, PostEntradaDesdePedido } from "./diseño.ts";
import { tAlmacen } from "../i18n/index.ts";


interface ItemPedidoCompraApi {
    id: string;
    fecha: string;
    codigo: string;
    remitente: string;
    proveedor_id: string;
    almacen_id: string | null;
}

interface LineaPedidoCompraApi {
    id: string;
    articulo_id: string;
    sku: string;
    descripcion: string;
    cantidad: number;
    cantidad_recibida: number;
    cerrada: boolean;
    por_lotes: boolean;
}

interface PedidoCompraApi extends ItemPedidoCompraApi {
    lineas: LineaPedidoCompraApi[];
}

const baseUrl = `/almacen/pedido_compra`;

const itemPedidoCompraDesdeApi = (api: ItemPedidoCompraApi): ItemPedidoCompra => ({
    id: api.id,
    fecha: new Date(Date.parse(api.fecha)),
    codigo: api.codigo,
    proveedor: api.remitente,
    proveedorId: api.proveedor_id,
    almacenId: api.almacen_id ?? null,
});

const lineaPedidoCompraDesdeApi = (api: LineaPedidoCompraApi): LineaPedidoCompra => ({
    id: api.id,
    articuloId: api.articulo_id,
    sku: api.sku,
    descripcion: api.descripcion,
    cantidad: api.cantidad,
    cantidadRecibida: api.cantidad_recibida,
    cerrada: api.cerrada,
    porLotes: api.por_lotes,
});

const pedidoCompraDesdeApi = (api: PedidoCompraApi): PedidoCompra => ({
    ...itemPedidoCompraDesdeApi(api),
    lineas: api.lineas.map(lineaPedidoCompraDesdeApi),
});

export const getPedidos: GetPedidos = (filtro, orden, paginacion) => {
    const q = criteriaQuery(filtro, orden, paginacion);
    return RestAPI.get<{ datos: ItemPedidoCompraApi[]; total: number }>(baseUrl + q).then((respuesta) => ({
        datos: respuesta.datos.map(itemPedidoCompraDesdeApi),
        total: respuesta.total,
    }));
};

export const getPedido: GetPedido = async (id) => {
    const respuesta = await RestAPI.get<{ datos: PedidoCompraApi }>(`${baseUrl}/${id}`);
    return pedidoCompraDesdeApi(respuesta.datos);
};

export const postEntradaDesdePedido: PostEntradaDesdePedido = async (nueva: NuevaEntradaDesdePedido) => {

    const lineaAApi = (linea: LineaNuevaEntradaDesdePedido) => ({
        linea_pedido_id: linea.linea_pedido_id,
        cantidad: linea.cantidad,
        lote_id: linea.lote_id,
        caducidad: linea.caducidad ?? null,
        tipo_caja_id: linea.tipo_caja_id,
        num_cajas: linea.num_cajas,
        subcaja_compra_id: linea.subcaja_compra_id ?? null,
        palet_num: linea.palet_num ?? null,
    });

    const respuesta = await RestAPI.post(
        `/almacen/orden/desde_pedido_compra`,
        {
            ubicacion_id: nueva.ubicacionId,
            pedido_id: nueva.pedidoCompraId,
            ...(
                "lineas" in nueva ? { lineas: nueva.lineas!.map((l) => lineaAApi(l)) } : {}
            )
        },
        tAlmacen("pedido_compra.errorAlCrearEntradaDesdePedido")
    );
    return respuesta.id as string;
};

// TODO: actualizar cuando el servidor devuelva el formato plano
interface LineaNuevaEntradaDesdePedidoApi {
    id: string;
    cantidad: number;
    lotes?: {
        id: string;
        cantidad: number;
        caducidad?: string | null;
    }[];
}

const lineaNuevaEntradaDesdeApi = (api: LineaNuevaEntradaDesdePedidoApi): LineaNuevaEntradaDesdePedido => ({
    linea_pedido_id: api.id,
    cantidad: api.cantidad,
    lote_id: api.lotes?.[0]?.id ?? null,
    caducidad: api.lotes?.[0]?.caducidad ?? null,
    tipo_caja_id: null,
    num_cajas: null,
    subcaja_compra_id: null,
    palet_num: null,
});

export const getInfoLineasPedidoCompra: GetInfoLineasPedidoCompra = async (pedidoCompraId, foto) => {
    const formData = new FormData();
    formData.append("foto", foto);

    const respuesta = await RestAPI.query<FormData, { lineas: LineaNuevaEntradaDesdePedidoApi[] }>(
        `${baseUrl}/${pedidoCompraId}/analizar_recepcion`,
        formData,
        tAlmacen("pedido_compra.errorAlLeerAlbaran")
    );
    return respuesta.lineas.map(lineaNuevaEntradaDesdeApi);
};
