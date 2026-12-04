import { Criteria, Filtro } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import {
    DireccionPedidoTienda,
    DocumentoPedidoTienda,
    EstadoPedidoTienda,
    FiltrosPedidoTienda,
} from "./diseño.ts";

export const TITULO_PEDIDOS_TIENDA = "Pedidos de la tienda";
export const TEXTO_SIN_NOMBRE = "Sin nombre";
export const TEXTO_SIN_DOCUMENTO = "Sin documento";

export const criteriaPedidosDefecto: Criteria = { ...criteriaDefecto, orden: ["fecha", "DESC"] };

export const filtrosPedidoTiendaIniciales: FiltrosPedidoTienda = {
    websiteId: null,
    texto: "",
    estado: "",
};

export type VarianteEstadoPedido = "exito" | "error" | "advertencia" | "primario" | "gris";

export const ESTADOS_PEDIDO_TIENDA: {
    valor: EstadoPedidoTienda;
    descripcion: string;
    variante: VarianteEstadoPedido;
}[] = [
    { valor: "CONFIRMADO", descripcion: "Confirmado", variante: "advertencia" },
    { valor: "PAGADO", descripcion: "Pagado", variante: "primario" },
    { valor: "CONVERTIDO", descripcion: "En el ERP", variante: "exito" },
    { valor: "ERROR_CONVERSION", descripcion: "Error al pasar al ERP", variante: "error" },
];

const estado = (valor: EstadoPedidoTienda) => ESTADOS_PEDIDO_TIENDA.find((e) => e.valor === valor);

export const textoEstadoPedido = (valor: EstadoPedidoTienda): string => estado(valor)?.descripcion ?? valor;

export const varianteEstadoPedido = (valor: EstadoPedidoTienda): VarianteEstadoPedido => estado(valor)?.variante ?? "gris";

export const filtroPedidos = (f: FiltrosPedidoTienda): Filtro => {
    const filtro: Filtro[] = [];
    if (f.websiteId !== null) filtro.push(["website_id", "=", String(f.websiteId)]);
    const texto = f.texto.trim();
    if (texto !== "") {
        filtro.push({
            or: [["comprador", "~", texto], ["email", "~", texto], ["codigo_documento", "~", texto]],
        });
    }
    if (f.estado) filtro.push(["estado", "=", f.estado]);
    return { and: filtro };
};

export const criteriaPedidos = (f: FiltrosPedidoTienda, criteria: Criteria): Criteria => ({
    filtro: filtroPedidos(f),
    orden: criteria.orden,
    paginacion: criteria.paginacion,
});

export const textoComprador = (p: { comprador: string | null; email: string | null }): string =>
    p.comprador || p.email || TEXTO_SIN_NOMBRE;

export const textoDocumento = (documento: DocumentoPedidoTienda | null): string => {
    if (!documento) return TEXTO_SIN_DOCUMENTO;
    const tipo = documento.tipo === "venta_tpv" ? "Venta TPV" : "Pedido";
    return `${tipo} ${documento.codigo ?? documento.id}`;
};

export const urlDocumento = (documento: DocumentoPedidoTienda | null): string | null => {
    if (!documento) return null;
    if (documento.tipo === "pedido_venta") return `/ventas/pedido?id=${documento.id}`;
    if (documento.tipo === "venta_tpv") return `/tpv/venta?id=${documento.id}`;
    return null;
};

export const urlPedidoTienda = (id: string): string => `/tienda_admin/pedido?id=${id}`;

export const lineasDireccion = (d: DireccionPedidoTienda | null): string[] => {
    if (!d) return [];
    const via = [d.tipo_via, d.nombre_via, d.numero, d.otros].filter(Boolean).join(" ");
    const lugar = [d.cod_postal, d.ciudad].filter(Boolean).join(" ");
    const region = [d.provincia, d.pais_id].filter(Boolean).join(", ");
    return [via, lugar, region].filter((l) => l !== "");
};
