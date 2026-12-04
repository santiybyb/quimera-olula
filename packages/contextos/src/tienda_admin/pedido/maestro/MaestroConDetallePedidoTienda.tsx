import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { formatearFechaHoraString, formatearMoneda } from "@olula/lib/dominio.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getIdUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { useEffect, useState } from "react";
import { SelectorWebsite } from "#/tienda_admin/comun/componentes/SelectorWebsite.tsx";
import { useWebsiteActivo } from "#/tienda_admin/comun/website_store.ts";
import { DetallePedidoTienda } from "../detalle/DetallePedidoTienda.tsx";
import { EstadoPedidoTienda } from "../componentes/EstadoPedidoTienda.tsx";
import { ItemPedidoTienda } from "../diseño.ts";
import {
    criteriaPedidosDefecto,
    ESTADOS_PEDIDO_TIENDA,
    filtrosPedidoTiendaIniciales,
    textoComprador,
    textoDocumento,
    TITULO_PEDIDOS_TIENDA,
} from "../dominio.ts";
import "./MaestroConDetallePedidoTienda.css";
import { getMaquina } from "./maquina.ts";

const fecha = (p: ItemPedidoTienda) => (p.fecha ? formatearFechaHoraString(p.fecha) : "");

const metaTablaPedidoTienda: MetaTabla<ItemPedidoTienda> = [
    { id: "comprador", cabecera: "Comprador", estilo: "destacado", render: (p: ItemPedidoTienda) => textoComprador(p) },
    { id: "fecha", cabecera: "Fecha", render: fecha },
    { id: "total", cabecera: "Total", render: (p: ItemPedidoTienda) => formatearMoneda(p.total, p.divisa) },
    { id: "estado", cabecera: "Estado", render: (p: ItemPedidoTienda) => <EstadoPedidoTienda estado={p.estado} /> },
    { id: "codigo_documento", cabecera: "Documento", render: (p: ItemPedidoTienda) => textoDocumento(p.documento) },
];

const TarjetaPedidoTienda = (pedido: ItemPedidoTienda) => (
    <div className="PedidoTienda-tarjeta" key={pedido.id}>
        <div className="PedidoTienda-tarjeta-fila">
            <strong>{textoComprador(pedido)}</strong>
            <EstadoPedidoTienda estado={pedido.estado} />
        </div>
        <div className="PedidoTienda-tarjeta-fila">
            <span>{fecha(pedido)}</span>
            <strong>{formatearMoneda(pedido.total, pedido.divisa)}</strong>
        </div>
        <div className="PedidoTienda-tarjeta-fila">
            <span>{[pedido.formaPago, pedido.formaEnvio].filter(Boolean).join(" · ")}</span>
            <span>{textoDocumento(pedido.documento)}</span>
        </div>
    </div>
);

const opcionesEstado = [
    { valor: "", descripcion: "Todos" },
    ...ESTADOS_PEDIDO_TIENDA.map(({ valor, descripcion }) => ({ valor, descripcion })),
];

export const MaestroConDetallePedidoTienda = () => {
    const id = getIdUrlParams();

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        pedidos: listaActivaEntidadesInicial<ItemPedidoTienda>(id, criteriaPedidosDefecto),
        filtros: filtrosPedidoTiendaIniciales,
    });

    const { pedidos, filtros } = ctx;
    const websiteId = useWebsiteActivo();
    const [texto, setTexto] = useState("");

    useUrlParams(pedidos.activo, pedidos.criteria);

    useEffect(() => {
        if (websiteId !== null) emitir("website_cambiado", websiteId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [websiteId]);

    return (
        <div className="PedidoTienda">
            <MaestroDetalle<ItemPedidoTienda>
                Maestro={
                    <>
                        <h2>{TITULO_PEDIDOS_TIENDA}</h2>
                        <SelectorWebsite />
                        <div className="PedidoTienda-filtros">
                            <QInput
                                label="Buscar por comprador, email o documento"
                                nombre="texto"
                                opcional
                                valor={texto}
                                onChange={(valor) => setTexto(valor as string)}
                                onEnterKeyUp={(valor) => emitir("filtros_cambiados", { texto: valor })}
                                onBlur={(valor) => {
                                    if (valor !== filtros.texto) emitir("filtros_cambiados", { texto: valor });
                                }}
                            />
                            <QSelect
                                label="Estado"
                                nombre="estado"
                                opcional
                                opciones={opcionesEstado}
                                valor={filtros.estado}
                                onChange={(opcion) => emitir("filtros_cambiados", { estado: opcion?.valor ?? "" })}
                            />
                        </div>
                        <Listado<ItemPedidoTienda>
                            metaTabla={metaTablaPedidoTienda}
                            mostrarFiltros={false}
                            criteria={pedidos.criteria}
                            modoInicial="tarjetas"
                            tarjeta={TarjetaPedidoTienda}
                            entidades={pedidos.lista}
                            totalEntidades={pedidos.total}
                            seleccionada={pedidos.activo}
                            onSeleccion={(payload) => emitir("pedido_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={
                    <DetallePedidoTienda
                        id={pedidos.activo}
                        cerrar={() => emitir("pedido_deseleccionado", null)}
                    />
                }
                seleccionada={pedidos.activo}
                modoDisposicion="maestro-50"
            />
        </div>
    );
};
