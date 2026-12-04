import { urlFicha } from "#/almacen/comun/fichas.ts";
import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { Fragment, useEffect, useState } from "react";
import { DesgloseCajaStockUbicacion, MoviStockUbicacion } from "#/almacen/ubicacion/diseño.ts";
import { getDesgloseCajaStockUbicacion, getStockUbicacion } from "#/almacen/ubicacion/infraestructura.ts";
import { tAlmacen, useTAlmacen } from "../../i18n/index.ts";
import { LoteConStock, lotesConStock } from "./lotes_con_stock.ts";
import "./MovimientosStockUbicacion.css";

/** Lo desplegado bajo una caja: sus movimientos o sus lotes. */
type Despliegue = "movimientos" | "lotes";

const TablaLotes = ({ lotes }: { lotes: LoteConStock[] }) => (
    <table className="lotes-articulo">
        <thead>
            <tr>
                <th>{tAlmacen("comun.lote")}</th>
                <th>{tAlmacen("comun.caducidad")}</th>
                <th>{tAlmacen("comun.cantidad")}</th>
            </tr>
        </thead>
        <tbody>
            {lotes.map((l) => (
                <tr key={l.lote}>
                    <td>{l.lote}</td>
                    <td>{l.caducidad ? formatearFechaString(l.caducidad) : ""}</td>
                    <td>{l.cantidad.toLocaleString("es-ES")}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

type GrupoCaja = {
    idCaja: string | null;
    caja: string | null;
    cantidad: number;
    movimientos: MoviStockUbicacion[];
};

const claveCaja = (idCaja: string | null) => idCaja ?? "__sin_caja";

// El desglose viene por caja y lote: se suma por caja. Solo incluye cajas con
// saldo != 0 en la ubicación, así que las que ya salieron no aparecen.
const agruparPorCaja = (
    desglose: DesgloseCajaStockUbicacion[],
    movimientos: MoviStockUbicacion[],
): GrupoCaja[] => {
    const mapa = new Map<string, GrupoCaja>();
    for (const d of desglose) {
        const clave = claveCaja(d.idCaja);
        if (!mapa.has(clave)) {
            mapa.set(clave, {
                idCaja: d.idCaja,
                caja: d.caja,
                cantidad: 0,
                movimientos: movimientos.filter((m) => m.idCaja === d.idCaja),
            });
        }
        mapa.get(clave)!.cantidad += d.cantidad;
    }
    return Array.from(mapa.values()).filter((g) => g.cantidad !== 0);
};

const TablaMovimientosPlana = ({ movimientos }: { movimientos: MoviStockUbicacion[] }) => (
    <table>
        <thead>
            <tr>
                <th>{tAlmacen("comun.fechaHora")}</th>
                <th>{tAlmacen("comun.lote")}</th>
                <th>{tAlmacen("comun.caja")}</th>
                <th>{tAlmacen("comun.concepto")}</th>
                <th>{tAlmacen("comun.cantidad")}</th>
            </tr>
        </thead>
        <tbody>
            {movimientos.map((m) => (
                <tr key={m.id}>
                    <td>{m.fechaHora.toLocaleString("es-ES")}</td>
                    <td>{m.lote}</td>
                    <td>
                        {m.caja
                            ? <ValorConEnlace href={urlFicha.caja(m.idCaja)} etiqueta={tAlmacen("comun.abrirCajaCaja", { caja: m.caja })}>{m.caja}</ValorConEnlace>
                            : tAlmacen("comun.sinCaja")}
                    </td>
                    <td>{m.concepto}</td>
                    <td>{m.cantidad.toLocaleString("es-ES")}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

const CajasArticulo = ({
    desglose,
    movimientos,
    conLotes,
}: {
    desglose: DesgloseCajaStockUbicacion[];
    movimientos: MoviStockUbicacion[];
    conLotes: boolean;
}) => {
    const t = useTAlmacen();
    const grupos = agruparPorCaja(desglose, movimientos);
    const [desplegadas, setDesplegadas] = useState<Map<string, Despliegue>>(new Map());

    const alternar = (clave: string, que: Despliegue) =>
        setDesplegadas((actuales) => {
            const nuevas = new Map(actuales);
            if (nuevas.get(clave) === que) nuevas.delete(clave);
            else nuevas.set(clave, que);
            return nuevas;
        });

    if (!grupos.length) return <p>{t("comun.sinCajasConStock")}</p>;

    return (
        <table className="cajas-articulo">
            <thead>
                <tr>
                    <th>{t("comun.caja")}</th>
                    <th>{t("comun.cantidad")}</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                {grupos.map((grupo) => {
                    const clave = claveCaja(grupo.idCaja);
                    const desplegado = desplegadas.get(clave);
                    return (
                        <Fragment key={clave}>
                            <tr>
                                <td>
                                    {grupo.caja
                                        ? <ValorConEnlace href={urlFicha.caja(grupo.idCaja)} etiqueta={t("comun.abrirCajaCaja", { caja: grupo.caja })}>{grupo.caja}</ValorConEnlace>
                                        : t("comun.sinCaja")}
                                </td>
                                <td>{grupo.cantidad.toLocaleString("es-ES")}</td>
                                <td className="cajas-articulo__acciones">
                                    <QBoton tamaño="pequeño" variante="borde" onClick={() => alternar(clave, "movimientos")}>
                                        {desplegado === "movimientos" ? t("comun.ocultarMovimientos") : t("comun.verMovimientos")}
                                    </QBoton>
                                    {conLotes && (
                                        <QBoton tamaño="pequeño" variante="borde" onClick={() => alternar(clave, "lotes")}>
                                            {desplegado === "lotes" ? t("comun.ocultarLotes") : t("comun.verLotes")}
                                        </QBoton>
                                    )}
                                </td>
                            </tr>
                            {desplegado && (
                                <tr>
                                    <td colSpan={3}>
                                        {desplegado === "movimientos"
                                            ? <TablaMovimientosPlana movimientos={grupo.movimientos} />
                                            : <TablaLotes lotes={lotesConStock(desglose.filter((d) => d.idCaja === grupo.idCaja))} />}
                                    </td>
                                </tr>
                            )}
                        </Fragment>
                    );
                })}
            </tbody>
        </table>
    );
};

/**
 * Stock de un artículo en una ubicación (un stock por ubicación), en pestañas: por cajas (con
 * sus movimientos y, si va por lotes, sus lotes), por lotes (caducidad y total) y sus
 * movimientos. Pensado para la expansión de una fila de tabla.
 */
export const MovimientosStockUbicacion = ({ stockUbicacionId }: { stockUbicacionId: string }) => {
    const t = useTAlmacen();
    const [movimientos, setMovimientos] = useState<MoviStockUbicacion[]>([]);
    const [desglose, setDesglose] = useState<DesgloseCajaStockUbicacion[]>([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        setCargando(true);
        Promise.all([getStockUbicacion(stockUbicacionId), getDesgloseCajaStockUbicacion(stockUbicacionId)])
            .then(([stock, desgloseCajas]) => {
                setMovimientos(stock.movimientos);
                setDesglose(desgloseCajas);
            })
            .finally(() => setCargando(false));
    }, [stockUbicacionId]);

    if (cargando) return <p>{t("comun.cargandoMovimientos")}</p>;
    if (!movimientos.length) return <p>{t("comun.sinMovimientos")}</p>;

    // Artículo por lotes: su stock lleva lote (el desglose es por caja y lote).
    const conLotes = movimientos.some((m) => !!m.lote) || desglose.some((d) => !!d.idLote);
    const lotes = lotesConStock(desglose);

    return (
        <div className="ExpansionMovimientos">
            <Tabs>
                <Tab label={t("comun.porCajas")}>
                    <CajasArticulo desglose={desglose} movimientos={movimientos} conLotes={conLotes} />
                </Tab>
                {conLotes && (
                    <Tab label={t("comun.porLotes")}>
                        {lotes.length ? <TablaLotes lotes={lotes} /> : <p>{t("comun.sinLotesConStock")}</p>}
                    </Tab>
                )}
                <Tab label={t("comun.movimientosPestana")}>
                    <TablaMovimientosPlana movimientos={movimientos} />
                </Tab>
            </Tabs>
        </div>
    );
};
