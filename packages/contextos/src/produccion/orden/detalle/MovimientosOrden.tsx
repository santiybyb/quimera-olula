import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { useEffect, useState } from "react";
import { fechaDdMmAaaa } from "../../comun/dominio.ts";
import { MovimientoProduccion } from "../../movimiento/diseño.ts";
import { etiquetaEstadoMovimiento, ordenarMovimientos, textoTareaMovimiento, textoTipoMovimiento } from "../../movimiento/dominio.ts";
import { getMovimientosOrden } from "../../movimiento/infraestructura.ts";
import { OrdenProduccion } from "../diseño.ts";
import { formatearCantidad } from "../dominio.ts";
import { tProduccion, useTProduccion } from "#/produccion/i18n/index.ts";

const columnas = (orden: OrdenProduccion): MetaTabla<MovimientoProduccion> => [
    { id: "tipo", get cabecera() { return tProduccion("orden.tipo"); }, render: (m) => textoTipoMovimiento(m.tipo) },
    { id: "articulo", get cabecera() { return tProduccion("orden.articulo"); }, estilo: "destacado", render: (m) => m.articulo ? `${m.articuloId} - ${m.articulo}` : m.articuloId },
    { id: "cantidad", get cabecera() { return tProduccion("orden.cantidad"); }, render: (m) => formatearCantidad(m.cantidad) },
    { id: "estado", get cabecera() { return tProduccion("orden.estado"); }, render: (m) => <EtiquetaEstado {...etiquetaEstadoMovimiento(m.estado)} /> },
    { id: "lote", get cabecera() { return tProduccion("orden.lote"); }, render: (m) => m.loteId },
    { id: "loteProducido", get cabecera() { return tProduccion("orden.loteProducido"); }, render: (m) => m.loteProducidoId },
    { id: "tarea", get cabecera() { return tProduccion("orden.tarea"); }, render: (m) => textoTareaMovimiento(m, orden.tareas) },
    { id: "fechaPrevista", get cabecera() { return tProduccion("orden.prevista"); }, render: (m) => fechaDdMmAaaa(m.fechaPrevista) },
    { id: "fechaReal", get cabecera() { return tProduccion("orden.real"); }, render: (m) => fechaDdMmAaaa(m.fechaReal) },
];

/**
 * Entradas y consumos de stock de los procesos de la orden. Se leen de nuevo cada vez que se
 * recarga la orden (tras lanzar, operar una tarea, terminar o sacar el proceso).
 */
export const MovimientosOrden = ({ orden }: { orden: OrdenProduccion }) => {
    const t = useTProduccion();
    const [movimientos, setMovimientos] = useState<MovimientoProduccion[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let vigente = true;
        setError(null);
        getMovimientosOrden(orden.id)
            .then((m) => vigente && setMovimientos(ordenarMovimientos(m)))
            .catch(() => vigente && setError(tProduccion("orden.errLeerMovimientos")));
        return () => {
            vigente = false;
        };
    }, [orden]);

    if (error) return <p className="nota-orden">{error}</p>;
    if (movimientos === null) return <p className="nota-orden">{t("orden.cargandoMovimientos")}</p>;
    if (movimientos.length === 0)
        return <p className="nota-orden">{t("orden.sinMovimientos")}</p>;
    return (
        <>
            <p className="nota-orden">
                {t("orden.notaConsumos")}
            </p>
            <QTabla<MovimientoProduccion> metaTabla={columnas(orden)} datos={movimientos} cargando={false} orden={[]} />
        </>
    );
};
