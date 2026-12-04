import { Criteria, Entidad, RespuestaLista } from "@olula/lib/diseño.ts";

export type EstadoPedidoTienda = "CONFIRMADO" | "PAGADO" | "CONVERTIDO" | "ERROR_CONVERSION";

export interface DocumentoPedidoTienda {
    tipo: string;
    id: string;
    codigo: string | null;
}

export interface ItemPedidoTienda extends Entidad {
    id: string;
    websiteId: number;
    estado: EstadoPedidoTienda;
    fecha: string | null;
    comprador: string | null;
    email: string | null;
    total: number;
    divisa: string;
    formaPago: string | null;
    formaEnvio: string | null;
    documento: DocumentoPedidoTienda | null;
    error: string | null;
}

export interface DireccionPedidoTienda {
    tipo_via?: string | null;
    nombre_via?: string | null;
    numero?: string | null;
    otros?: string | null;
    cod_postal?: string | null;
    ciudad?: string | null;
    provincia?: string | null;
    pais_id?: string | null;
}

export interface LineaPedidoTienda {
    id: string;
    referencia: string;
    descripcion: string;
    cantidad: number;
    precio: number;
    total: number;
}

export interface PedidoTienda extends ItemPedidoTienda {
    telefono: string | null;
    idFiscal: string | null;
    direccionFacturacion: DireccionPedidoTienda | null;
    direccionEnvio: DireccionPedidoTienda | null;
    dedicatoria: string | null;
    neto: number;
    totalIva: number;
    lineas: LineaPedidoTienda[];
}

export interface FiltrosPedidoTienda {
    websiteId: number | null;
    texto: string;
    estado: EstadoPedidoTienda | "";
}

export type GetPedidosTienda = (filtros: FiltrosPedidoTienda, criteria: Criteria) => RespuestaLista<ItemPedidoTienda>;
export type GetPedidoTienda = (id: string) => Promise<PedidoTienda>;
