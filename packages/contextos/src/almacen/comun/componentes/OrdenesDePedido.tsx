import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ItemOrdenAlmacen } from "#/almacen/orden/diseño.ts";
import { etiquetaEstadoOrden } from "#/almacen/orden/dominio.ts";
import { getOrdenes } from "#/almacen/orden/infraestructura.ts";
import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { Filtro } from "@olula/lib/diseño.ts";
import { useEffect, useState } from "react";
import { tAlmacen, useTAlmacen } from "../../i18n/index.ts";
import "./OrdenesDePedido.css";

const TIPOS: Record<string, () => string> = {
    ENTRADA: () => tAlmacen("comun.entrada"),
    SALIDA: () => tAlmacen("comun.salida"),
    TRASPASO: () => tAlmacen("comun.traspaso"),
};

/**
 * Las órdenes de almacén de un pedido de venta (salidas, también las que agrupan varios pedidos)
 * o de compra (entradas), con enlace a cada una.
 */
export const OrdenesDePedido = ({ campo, pedidoId }: { campo: "pedido_venta_id" | "pedido_compra_id"; pedidoId: string }) => {
    const t = useTAlmacen();
    const [ordenes, setOrdenes] = useState<ItemOrdenAlmacen[] | null>(null);

    useEffect(() => {
        let vigente = true;
        setOrdenes(null);
        getOrdenes([[campo, "=", pedidoId]] as unknown as Filtro, ["fecha", "DESC"], { limite: 50, pagina: 1 })
            .then(({ datos }) => { if (vigente) setOrdenes(datos); })
            .catch(() => { if (vigente) setOrdenes([]); });
        return () => { vigente = false; };
    }, [campo, pedidoId]);

    if (ordenes === null) return null;

    return (
        <section className="OrdenesDePedido">
            <h4>{t("comun.ordenesDelPedido")}</h4>
            {ordenes.length === 0 ? (
                <p className="q-texto-secundario">{t("comun.pedidoSinOrdenes")}</p>
            ) : (
                <ul>
                    {ordenes.map((o) => (
                        <li key={o.id}>
                            <ValorConEnlace href={urlFicha.orden(o.id)} etiqueta={t("comun.abrirOrden", { id: o.id })}>
                                <strong>{o.id}</strong>
                            </ValorConEnlace>
                            <span className="q-texto-secundario">{TIPOS[o.tipo]?.() ?? o.tipo}</span>
                            {o.descripcion && <span className="OrdenesDePedido__descripcion">{o.descripcion}</span>}
                            <EtiquetaEstado {...etiquetaEstadoOrden(o)} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};
