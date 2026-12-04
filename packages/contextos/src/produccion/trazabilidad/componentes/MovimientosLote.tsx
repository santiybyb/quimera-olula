import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fechaDdMmAaaa } from "../../comun/dominio.ts";
import { formatearCantidad } from "../../orden/dominio.ts";
import { EntradasSalidasLote, MovimientoLote } from "../diseño.ts";
import { cantidadConSigno, textoDocumentoMovimiento, textoErrorLectura, textoTercero, textoTipoMovimientoLote } from "../dominio.ts";
import { getEntradasSalidasLote } from "../infraestructura.ts";
import { urlOrdenProduccion } from "./urls.ts";
import "./Trazabilidad.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const metaTabla: MetaTabla<MovimientoLote> = [
    { id: "fecha", get cabecera() { return tProduccion("trazabilidad.fecha"); }, ancho: "11%", render: (m) => fechaDdMmAaaa(m.fecha) },
    { id: "tipo", get cabecera() { return tProduccion("trazabilidad.tipo"); }, ancho: "16%", render: (m) => textoTipoMovimientoLote(m.tipo) },
    { id: "documento", get cabecera() { return tProduccion("trazabilidad.documento"); }, estilo: "destacado", render: (m) => textoDocumentoMovimiento(m) },
    { id: "tercero", get cabecera() { return tProduccion("trazabilidad.tercero"); }, render: (m) => textoTercero(m) },
    { id: "almacenId", get cabecera() { return tProduccion("trazabilidad.almacen"); }, ancho: "8%" },
    {
        id: "cantidad",
        get cabecera() { return tProduccion("trazabilidad.cantidad"); },
        ancho: "11%",
        render: (m) => <span className={m.cantidad < 0 ? "cantidad-salida" : "cantidad-entrada"}>{cantidadConSigno(m.cantidad)}</span>,
    },
];

/** Resumen del lote (los datos que devuelve la trazabilidad) para la pantalla de trazabilidad. */
export const ResumenLoteTrazado = ({ datos }: { datos: EntradasSalidasLote }) => {
    const t = useTProduccion();
    return (
    <dl className="resumen-lote-trazado">
        <div><dt>{t("trazabilidad.articulo")}</dt><dd>{datos.articulo ? `${datos.articuloId} - ${datos.articulo}` : datos.articuloId || "—"}</dd></div>
        <div><dt>{t("trazabilidad.caducidad")}</dt><dd>{fechaDdMmAaaa(datos.caducidad) || "—"}</dd></div>
        <div>
            <dt>{t("trazabilidad.ordenProduccion")}</dt>
            <dd>{datos.ordenId ? <Link to={urlOrdenProduccion(datos.ordenId)}>{datos.ordenId}</Link> : "—"}</dd>
        </div>
        <div><dt>{t("trazabilidad.fechaFabricacion")}</dt><dd>{fechaDdMmAaaa(datos.fechaFabricacion) || "—"}</dd></div>
        <div><dt>{t("trazabilidad.cliente")}</dt><dd>{datos.clienteId || "—"}</dd></div>
    </dl>
    );
};

/**
 * Entradas y salidas del lote (movimientos hechos): compras, ventas, producción, transferencias y
 * otros, con su documento y su tercero, y los totales. `alCargar` recibe los datos (la pantalla
 * de trazabilidad los usa para el resumen del lote).
 */
export const MovimientosLote = ({
    loteId,
    alCargar,
}: {
    loteId: string;
    alCargar?: (datos: EntradasSalidasLote | null) => void;
}) => {
    const t = useTProduccion();
    const [datos, setDatos] = useState<EntradasSalidasLote | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let vigente = true;
        setDatos(null);
        setError(null);
        getEntradasSalidasLote(loteId)
            .then((d) => {
                if (!vigente) return;
                setDatos(d);
                alCargar?.(d);
            })
            .catch((e) => {
                if (!vigente) return;
                setError(textoErrorLectura(e, tProduccion("trazabilidad.errorMovimientos")));
                alCargar?.(null);
            });
        return () => {
            vigente = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loteId]);

    if (error) return <p className="nota-trazabilidad">{error}</p>;
    if (datos === null) return <p className="nota-trazabilidad">{t("trazabilidad.cargandoMovimientos")}</p>;

    return (
        <div className="MovimientosLote">
            <dl className="totales-lote">
                <div><dt>{t("trazabilidad.entradas")}</dt><dd>{formatearCantidad(datos.entradas)}</dd></div>
                <div><dt>{t("trazabilidad.salidas")}</dt><dd>{formatearCantidad(datos.salidas)}</dd></div>
                <div><dt>{t("trazabilidad.saldo")}</dt><dd>{formatearCantidad(datos.saldo)}</dd></div>
            </dl>
            {datos.movimientos.length === 0
                ? <p className="nota-trazabilidad">{t("trazabilidad.sinMovimientos")}</p>
                : <QTabla<MovimientoLote> metaTabla={metaTabla} datos={datos.movimientos} cargando={false} orden={[]} />}
        </div>
    );
};
