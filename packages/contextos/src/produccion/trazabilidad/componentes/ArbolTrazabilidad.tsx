import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { fechaDdMmAaaa } from "../../comun/dominio.ts";
import { FilaArbol, MovimientoLote, SentidoTrazabilidad, Trazabilidad } from "../diseño.ts";
import {
    cantidadConSigno,
    filasArbol,
    lotesRelacionados,
    textoArticuloTrazado,
    textoDocumentoMovimiento,
    textoEnlace,
    textoErrorLectura,
    textoTercero,
    textoTipoMovimientoLote,
} from "../dominio.ts";
import { getTrazabilidad } from "../infraestructura.ts";
import { urlOrdenProduccion } from "./urls.ts";
import "./Trazabilidad.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

const Documento = ({ m }: { m: MovimientoLote }) => (
    <li className="documento-lote">
        <span className="tipo">{textoTipoMovimientoLote(m.tipo)}</span>
        <span className="codigo">{textoDocumentoMovimiento(m)}</span>
        {textoTercero(m) && <span className="tercero">{textoTercero(m)}</span>}
        <span className="fecha">{fechaDdMmAaaa(m.fecha)}</span>
        <span className={m.cantidad < 0 ? "cantidad-salida" : "cantidad-entrada"}>{cantidadConSigno(m.cantidad)}</span>
    </li>
);

const Nodo = ({ fila, atras, abrirLote }: { fila: FilaArbol; atras: boolean; abrirLote?: (loteId: string) => void }) => {
    const t = useTProduccion();
    const { lote, enlace } = fila;
    const nombreLote = fila.sinLote
        ? <span className="lote-codigo sin-lote">{t("trazabilidad.sinLote")}</span>
        : abrirLote && fila.profundidad > 0
            ? <button type="button" className="lote-codigo enlace" onClick={() => abrirLote(fila.loteId)}>{fila.loteId}</button>
            : <span className="lote-codigo">{fila.loteId}</span>;
    const articulo = fila.sinLote ? textoArticuloTrazado(fila.sinLote) : lote ? textoArticuloTrazado(lote) : "";

    return (
        <li className={`nodo-trazabilidad nivel-${Math.min(fila.profundidad, 6)}`} style={{ paddingLeft: `${fila.profundidad * 1.75}rem` }}>
            <div className="nodo-cabecera">
                <span className="nivel" title={t("trazabilidad.nivel")}>N{fila.profundidad}</span>
                {nombreLote}
                {articulo && <span className="articulo">{articulo}</span>}
                {lote?.ordenId && (
                    <span className="orden">
                        {t("trazabilidad.orden")} <Link to={urlOrdenProduccion(lote.ordenId)}>{lote.ordenId}</Link>
                        {lote.fechaFabricacion && t("trazabilidad.fabricado", { fecha: fechaDdMmAaaa(lote.fechaFabricacion) })}
                    </span>
                )}
                {lote?.caducidad && <span className="caducidad">{t("trazabilidad.caduca", { fecha: fechaDdMmAaaa(lote.caducidad) })}</span>}
                {enlace && <span className="enlace-consumo">{textoEnlace(enlace)}</span>}
                {fila.repetido && <span className="repetido">{t("trazabilidad.yaMostrado")}</span>}
                {lote && !lote.existe && <span className="repetido">{t("trazabilidad.noEnTabla")}</span>}
            </div>
            {lote && !fila.repetido && lote.documentos.length > 0 && (
                <ul className="documentos-lote" aria-label={atras ? t("trazabilidad.compras") : t("trazabilidad.ventas")}>
                    {lote.documentos.map((m) => <Documento key={m.id} m={m} />)}
                </ul>
            )}
        </li>
    );
};

const textos = {
    atras: {
        get cargando() { return tProduccion("trazabilidad.atrasCargando"); },
        get error() { return tProduccion("trazabilidad.atrasError"); },
        get vacio() { return tProduccion("trazabilidad.atrasVacio"); },
        get ayuda() { return tProduccion("trazabilidad.atrasAyuda"); },
    },
    adelante: {
        get cargando() { return tProduccion("trazabilidad.adelanteCargando"); },
        get error() { return tProduccion("trazabilidad.adelanteError"); },
        get vacio() { return tProduccion("trazabilidad.adelanteVacio"); },
        get ayuda() { return tProduccion("trazabilidad.adelanteAyuda"); },
    },
};

/**
 * Trazabilidad de un lote como árbol por niveles (lista indentada). Hacia atrás: los lotes que
 * consumió y sus compras; hacia delante: los lotes en los que se usó, sus ventas y los clientes.
 * `abrirLote` permite saltar a la trazabilidad de otro lote del árbol.
 */
export const ArbolTrazabilidad = ({
    loteId,
    sentido,
    abrirLote,
}: {
    loteId: string;
    sentido: SentidoTrazabilidad;
    abrirLote?: (loteId: string) => void;
}) => {
    const [trazabilidad, setTrazabilidad] = useState<Trazabilidad | null>(null);
    const [error, setError] = useState<string | null>(null);
    const atras = sentido === "atras";
    const t = useTProduccion();
    const tx = textos[sentido];

    useEffect(() => {
        let vigente = true;
        setTrazabilidad(null);
        setError(null);
        getTrazabilidad(loteId, sentido)
            .then((d) => vigente && setTrazabilidad(d))
            .catch((e) => vigente && setError(textoErrorLectura(e, textos[sentido].error)));
        return () => {
            vigente = false;
        };
    }, [loteId, sentido]);

    const filas = useMemo(() => (trazabilidad ? filasArbol(trazabilidad) : []), [trazabilidad]);

    if (error) return <p className="nota-trazabilidad">{error}</p>;
    if (!trazabilidad) return <p className="nota-trazabilidad">{tx.cargando}</p>;

    const sinRelacionados = lotesRelacionados(trazabilidad).length === 0 && filas.length <= 1;

    return (
        <div className={`ArbolTrazabilidad ${sentido}`}>
            <p className="nota-trazabilidad">
                {tx.ayuda} {trazabilidad.niveles > 0 && t("trazabilidad.niveles", { n: trazabilidad.niveles })}
            </p>
            {trazabilidad.truncado && (
                <QAviso variante="advertencia">
                    {t("trazabilidad.truncado")}
                </QAviso>
            )}
            {!atras && trazabilidad.clientes.length > 0 && (
                <div className="clientes-trazados">
                    <h4>{t("trazabilidad.clientesLlego")}</h4>
                    <ul>
                        {trazabilidad.clientes.map((c) => (
                            <li key={c.clienteId || c.cliente}>
                                <strong>{c.cliente && c.clienteId ? `${c.clienteId} - ${c.cliente}` : c.cliente || c.clienteId || t("trazabilidad.sinCliente")}</strong>
                                {c.lotes.length > 0 && <span>{t("trazabilidad.lotesN", { lotes: c.lotes.join(", ") })}</span>}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {sinRelacionados && <p className="nota-trazabilidad">{tx.vacio}</p>}
            <ul className="arbol-trazabilidad">
                {filas.map((f) => <Nodo key={f.clave} fila={f} atras={atras} abrirLote={abrirLote} />)}
            </ul>
        </div>
    );
};

