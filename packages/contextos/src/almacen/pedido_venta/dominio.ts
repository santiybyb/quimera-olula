import { plugin } from "@olula/lib/dominio.js";
import { CompetidorLinea, DisponibilidadPedido, EstadoLinea, ItemPedidoVenta, LineaPedidoVenta, PedidoVenta, PosicionCompetidor } from "./diseño.ts";
import { tAlmacen } from "../i18n/index.ts";

export const itemPedidoVentaVacio: ItemPedidoVenta = {
    id: "",
    fecha: new Date(0),
    cliente: "",
    codigo: "",
};

export const lineaPedidoVentaVacia: LineaPedidoVenta = {
    id: "",
    referencia: "",
    descripcion: "",
    cantidad: 0,
    pvpUnitario: 0,
    pvpTotal: 0,
    servida: 0,
    cerrada: false,
    prioritaria: false,
};

export const pedidoVentaVacio: PedidoVenta = {
    ...itemPedidoVentaVacio,
    observaciones: "",
    lineas: [],
};

export const ESTILO_DISPONIBILIDAD: Record<DisponibilidadPedido, { label: string; color: string }> = {
    total:          { get label() { return tAlmacen("pedido_venta.total"); },        color: 'var(--color-exito-texto)' },
    parcial:        { get label() { return tAlmacen("pedido_venta.parcial"); },      color: 'var(--color-advertencia-texto)' },
    sin_stock:      { get label() { return tAlmacen("pedido_venta.sinStock"); },    color: 'var(--color-error-texto)' },
    en_salida:      { get label() { return tAlmacen("pedido_venta.enSalida"); },    color: 'var(--color-info-texto)' },
    parcial_salida: { get label() { return tAlmacen("pedido_venta.parcSalida"); }, color: 'light-dark(#7c3aed, #a78bfa)' },
};

export const ETIQUETA_POSICION: Record<PosicionCompetidor, string> = {
    get en_salida() { return tAlmacen("pedido_venta.enSalida2"); },
    get delante() { return tAlmacen("pedido_venta.delante"); },
    get detras() { return tAlmacen("pedido_venta.detras"); },
};

export const estadosPorLinea = (estados: EstadoLinea[]): Record<string, EstadoLinea> =>
    Object.fromEntries(estados.map((e) => [e.lineaId, e]));

export type FilaCompetencia = Omit<CompetidorLinea, 'posicion'> & {
    id: string;
    posicion: PosicionCompetidor | 'propia';
};

const ORDEN_POSICION: Record<FilaCompetencia['posicion'], number> = {
    en_salida: 0,
    delante: 1,
    propia: 2,
    detras: 3,
};

/** Competidores de la línea en orden de prioridad, con la propia línea
 * intercalada en su sitio (tras los que van delante y antes de los de detrás). */
export const filasCompetencia = (pedido: ItemPedidoVenta, estado: EstadoLinea): FilaCompetencia[] => {
    const propia: FilaCompetencia = {
        id: estado.lineaId,
        pedidoId: pedido.id,
        codigo: pedido.codigo,
        fecha: pedido.fecha,
        cliente: pedido.cliente,
        lineaId: estado.lineaId,
        pendiente: estado.pendiente,
        asignado: estado.asignado,
        prioritaria: estado.prioritaria,
        posicion: 'propia',
    };
    const competidores: FilaCompetencia[] = estado.competidores.map((c) => ({ ...c, id: c.lineaId }));
    // sort es estable: dentro de cada grupo se mantiene el orden del servidor
    return [...competidores, propia].sort(
        (a, b) => ORDEN_POSICION[a.posicion] - ORDEN_POSICION[b.posicion]
    );
};

/** La prioridad de líneas solo existe con el plugin SGA activo. */
export const prioridadDisponible = (): boolean => plugin("sga") === "activo";

export const hayLineasPrioritarias = (pedido: PedidoVenta): boolean =>
    pedido.lineas.some((l) => l.prioritaria);
