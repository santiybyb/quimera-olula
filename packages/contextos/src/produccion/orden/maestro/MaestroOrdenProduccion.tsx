import { filtroCliente, filtroFechaDocumento } from "#/ventas/comun/filtros.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { filtroFechas, MetaFiltro } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.js";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { useState } from "react";
import { useNavigate } from "react-router";
import { fechaDdMmAaaa } from "../../comun/dominio.ts";
import { MaestroSimple } from "../../comun/maestro_simple/MaestroSimple.tsx";
import { CrearOrden } from "../crear/CrearOrden.tsx";
import { DetalleOrden } from "../detalle/DetalleOrden.tsx";
import { OrdenProduccion } from "../diseño.ts";
import { EstadoOrden } from "../EstadoOrden.tsx";
import { ESTADOS_ORDEN, formatearCantidad } from "../dominio.ts";
import { ImprimirHojasOrden } from "../imprimir_hojas/ImprimirHojasOrden.tsx";
import { getOrden, getOrdenes } from "../infraestructura.ts";
import "./MaestroOrdenProduccion.css";
import { tProduccion, useTProduccion } from "#/produccion/i18n/index.ts";


// Los id de columna son los campos de la API: con ellos se ordena.
const metaTabla: MetaTabla<OrdenProduccion> = [
    { id: "id", get cabecera() { return tProduccion("orden.codigo"); }, estilo: "secundario", prioridad: "alta" },
    { id: "fecha", get cabecera() { return tProduccion("orden.fecha"); }, render: (o) => fechaDdMmAaaa(o.fecha), prioridad: "alta" },
    { id: "fecha_entrega", get cabecera() { return tProduccion("orden.entrega"); }, render: (o) => fechaDdMmAaaa(o.fechaEntrega) },
    { id: "estado", get cabecera() { return tProduccion("orden.estado"); }, render: (o) => <EstadoOrden orden={o} />, prioridad: "alta" },
    { id: "descripcion", get cabecera() { return tProduccion("orden.descripcion"); }, estilo: "destacado" },
    { id: "cliente", get cabecera() { return tProduccion("orden.cliente"); }, render: (o) => o.cliente || o.clienteId },
    { id: "total_lotes", get cabecera() { return tProduccion("orden.lotes"); }, render: (o) => formatearCantidad(o.totalLotes), prioridad: "baja" },
    { id: "total_uds", get cabecera() { return tProduccion("orden.unidades"); }, render: (o) => formatearCantidad(o.totalUds) },
];

const metaFiltro: MetaFiltro = {
    id: {
        id: "id",
        get label() { return tProduccion("orden.codigo"); },
        tipo: "texto",
        filtro: (v) => (v ? ["id", "~", v as string] : null),
    },
    descripcion: {
        id: "descripcion",
        get label() { return tProduccion("orden.descripcion"); },
        tipo: "texto",
        filtro: (v) => (v ? ["descripcion", "~", v as string] : null),
    },
    estado: {
        id: "estado",
        get label() { return tProduccion("orden.estado"); },
        tipo: "multiseleccion",
        opciones: ESTADOS_ORDEN,
        filtro: (valor) => {
            const elegidos = (valor as string[]) ?? [];
            if (elegidos.length === 0 || elegidos.length === ESTADOS_ORDEN.length) return null;
            return ["estado", "in", elegidos as unknown as string];
        },
    },
    fecha: filtroFechaDocumento,
    fecha_entrega: {
        id: "fecha_entrega",
        get label() { return tProduccion("orden.fechaDeEntrega"); },
        tipo: "intervalo_fechas",
        filtro: (v) => filtroFechas("fecha_entrega", v),
    },
    cliente_id: filtroCliente,
};

/** Las más recientes primero (el código crece con el contador). */
const criteriaBase: Criteria = { ...criteriaDefecto, orden: ["id", "DESC"] };

const consultas = { getUno: getOrden, getLista: getOrdenes };

/** Producción > Órdenes de producción (`pr_ordenesproduccion` con su lote). */
export const MaestroOrdenProduccion = () => {
    const t = useTProduccion();
    const navegar = useNavigate();
    const [imprimiendo, setImprimiendo] = useState(false);
    return (
    <>
    <MaestroSimple<OrdenProduccion>
        clase="MaestroOrdenProduccion"
        titulo={t("orden.ordenesDeProduccion")}
        textoNuevo={t("orden.nuevaOrdenCorto")}
        metaTabla={metaTabla}
        metaFiltro={metaFiltro}
        consultas={consultas}
        criteriaBase={criteriaBase}
        accionesExtra={
            <>
                <QBoton variante="borde" onClick={() => navegar("/produccion/generar_ordenes")}>{t("orden.generarOrdenes")}</QBoton>
                <QBoton variante="borde" onClick={() => setImprimiendo(true)}>{t("orden.imprimirVariasHojas")}</QBoton>
            </>
        }
        tarjeta={(o) => (
            <div key={o.id}>
                <div>{o.id} · {o.descripcion} <EstadoOrden orden={o} /></div>
                <div>{fechaDdMmAaaa(o.fecha)}{o.cliente ? ` · ${o.cliente}` : ""} · {formatearCantidad(o.totalUds)} {t("orden.uds")}</div>
            </div>
        )}
        crear={(publicar) => <CrearOrden publicar={publicar} />}
        detalle={(id, publicar) => <DetalleOrden id={id} publicar={publicar} />}
    />
    {imprimiendo && <ImprimirHojasOrden cerrar={() => setImprimiendo(false)} />}
    </>
    );
};
