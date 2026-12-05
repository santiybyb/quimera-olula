import { urlListado } from "#/almacen/comun/fichas.ts";
import { OrdenesDePedido } from "../../comun/componentes/OrdenesDePedido.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useEffect } from "react";
import { ItemPedidoCompra } from "../diseño.ts";
import { EntradaCreada } from "../vistas/entrada_creada/EntradaCreada.tsx";
import { LeerAlbaran } from "../vistas/recibir_albaran/LeerAlbaran.tsx";
import { RecibirAlbaran } from "../vistas/recibir_albaran/RecibirAlbaran.tsx";
import { contextoDetallePedidoCompraInicial } from "./detalle.ts";
import "./DetallePedidoCompra.css";
import { getMaquina } from "./maquina.ts";
import { TabLineas } from "./TabLineas.tsx";
import { useTAlmacen } from "../../i18n/index.ts";

/**
 * Componente detalle de solo lectura para pedidos de compra.
 *
 * Recibe el ID como prop (string | undefined), no la entidad completa.
 * La máquina carga el pedido cuando cambia el ID.
 *
 * No incluye formularios de edición, modales de borrado ni botones de acción.
 */
export const DetallePedidoCompra = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTAlmacen();
    const { ctx, emitir } = useMaquina(getMaquina, contextoDetallePedidoCompraInicial, publicar);

    // Recargar cuando el ID cambia (o se deselecciona con undefined)
    useEffect(() => {
        emitir("pedido_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.pedido.id) return null;

    const titulo = (p: ItemPedidoCompra) => `${p.codigo} — ${p.proveedor}`;

    return (
        <Detalle
            id={id}
            obtenerTitulo={titulo}
            setEntidad={() => {}}
            entidad={ctx.pedido}
            cerrarDetalle={() => emitir("pedido_deseleccionado", null, true)}
        >
            <div className="DetallePedidoCompra">
                <dl className="DetallePedidoCompra__datos">
                    <div>
                        <dt>{t("pedido_compra.codigo")}</dt>
                        <dd>{ctx.pedido.codigo}</dd>
                    </div>
                    <div>
                        <dt>{t("pedido_compra.fecha")}</dt>
                        <dd>{ctx.pedido.fecha.toLocaleDateString()}</dd>
                    </div>
                    <div className="DetallePedidoCompra__proveedor">
                        <dt>
                            {t("pedido_compra.proveedor")}
                            {ctx.pedido.proveedorId && (
                                <span className="DetallePedidoCompra__codigo-proveedor">{ctx.pedido.proveedorId}</span>
                            )}
                        </dt>
                        <dd>{ctx.pedido.proveedor}</dd>
                    </div>
                </dl>

                <div className="botones maestro-botones">
                    <QBoton onClick={() => emitir("crear_entrada_solicitado")}>
                        {t("pedido_compra.recibirAlbaran")}
                    </QBoton>
                    <QBoton onClick={() => emitir("leer_albaran_solicitado")}>
                        {t("pedido_compra.leerAlbaran")}
                    </QBoton>
                    <QBoton variante="borde" enlace={urlListado.ordenesDePedidoCompra(ctx.pedido.id)}>{t("pedido_compra.verOrdenes")}</QBoton>
                </div>

                <OrdenesDePedido campo="pedido_compra_id" pedidoId={ctx.pedido.id} />

                <Tabs children={[
                    <Tab
                        label={t("pedido_compra.lineas")}
                        key="tab-lineas"
                        children={
                            <TabLineas lineas={ctx.pedido.lineas} />
                        }
                    />,
                ]} />
            </div>

            {ctx.estado === "LEYENDO_ALBARAN" && (
                <LeerAlbaran
                    publicar={emitir}
                    pedidoCompraId={ctx.pedido.id}
                />
            )}
            {ctx.estado === "COMPARANDO_ALBARAN" && (
                <RecibirAlbaran
                    publicar={emitir}
                    pedidoCompraId={ctx.pedido.id}
                    proveedorId={ctx.pedido.proveedorId}
                    almacenId={ctx.pedido.almacenId}
                    lineasPedido={ctx.pedido.lineas}
                    lineasDetectadas={ctx.lineasDetectadas}
                />
            )}
            {ctx.estado === "ENTRADA_CREADA" && (
                <EntradaCreada
                    publicar={emitir}
                    idOrden={ctx.idOrdenCreada}
                />
            )}
        </Detalle>
    );
};
