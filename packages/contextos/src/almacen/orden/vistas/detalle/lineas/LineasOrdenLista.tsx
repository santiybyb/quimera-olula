import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { urlFicha } from "#/almacen/comun/fichas.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { MetaTabla } from "@olula/componentes/atomos/qtablacontrolada.tsx";
import { QTarjetaGenerica } from "@olula/componentes/moleculas/qtarjeta_generica.tsx";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { criteriaDefecto, plugin } from "@olula/lib/dominio.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useContext } from "react";
import { LecturaLineaOrden, LineaOrdenAlmacen, OrdenAlmacen } from "../../../diseño.ts";
import { deleteLecturaOrden } from "../../../infraestructura.ts";
import { ordenNoEsMia, pedidoUnicoDeOrden, sobranteLinea, textoCambioPedido } from "../../../dominio.ts";
import { definicionDeLinea, tieneFaseDrop, tieneFasePick } from "../../../pasos/catalogo.ts";
import { cantidadHecha, cantidadPendiente } from "../../../pasos/lector.ts";
import "./LineasOrdenLista.css";
import { tAlmacen, useTAlmacen } from "../../../../i18n/index.ts";

const formatearFechaHoraLectura = (fechaHora: Date | string): string => {
    const d = fechaHora instanceof Date ? fechaHora : new Date(fechaHora);
    return isNaN(d.getTime()) ? String(fechaHora) : d.toLocaleString();
};

const textoFase = (fase: LecturaLineaOrden["fase"]): string | null =>
    fase === "PICK" ? tAlmacen("orden.faseRecogida") : fase === "DROP" ? tAlmacen("orden.faseColocacion") : null;

/** «APQ-A-01-1-1 · Caja BX-001004», con lo que haya. */
const lugar = (ubicacion: string | null, caja: string | null, claveCaja: "cajaCajaorigen" | "cajaCajadestino"): string =>
    [
        ubicacion,
        caja ? tAlmacen(`orden.${claveCaja}`, claveCaja === "cajaCajaorigen" ? { cajaOrigen: caja } : { cajaDestino: caja }) : null,
    ].filter(Boolean).join(" · ");

/**
 * Las lecturas de una línea («Ver más»). En escritorio, tabla; en móvil, un bloque por lectura:
 * fase, cantidad y lote arriba; de dónde sale y adónde va; la fecha y el botón de borrar.
 */
const ExpansionLecturas = (orden: OrdenAlmacen, publicar: EmitirEvento) => {
    const Componente = ({ entidad }: { entidad: LineaOrdenAlmacen }) => {
        const t = useTAlmacen();
        const { intentar } = useContext(ContextoError);
        const sgaActivo = plugin("sga") === "activo";
        const lecturas: LecturaLineaOrden[] = entidad.lecturas ?? [];
        if (!lecturas.length) return <p>{t("orden.sinLecturas")}</p>;
        const conOrigen = sgaActivo && orden.tipo !== "ENTRADA";
        const conDestino = sgaActivo && orden.tipo !== "SALIDA";
        const conFase = lecturas.some((l) => !!l.fase);

        const borrar = (l: LecturaLineaOrden) => (e?: React.MouseEvent) => {
            e?.stopPropagation();
            intentar(async () => {
                await deleteLecturaOrden(orden.id, l.id);
                publicar("lectura_registrada");
            });
        };

        return (
            <div className="LecturasLinea">
                <table className="LecturasLinea__tabla">
                    <thead>
                        <tr>
                            {conFase && <th>{t("orden.fase")}</th>}
                            <th>{t("orden.lote")}</th>
                            <th>{t("orden.cantidad")}</th>
                            <th>{t("orden.fechaHora")}</th>
                            {conOrigen && <th>{t("orden.ubiOrigen")}</th>}
                            {conOrigen && <th>{t("orden.cajaOrigen3")}</th>}
                            {conDestino && <th>{t("orden.ubiDestino")}</th>}
                            {conDestino && <th>{t("orden.cajaDestino3")}</th>}
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {lecturas.map((l) => (
                            <tr key={l.id}>
                                {conFase && <td>{textoFase(l.fase)}</td>}
                                <td>{l.loteId}</td>
                                <td>{l.cantidad}</td>
                                <td>{formatearFechaHoraLectura(l.fechaHora)}</td>
                                {conOrigen && <td>{l.ubicacionOrigen}</td>}
                                {conOrigen && <td>{l.cajaOrigen}</td>}
                                {conDestino && <td>{l.ubicacionDestino}</td>}
                                {conDestino && <td>{l.cajaDestino}</td>}
                                <td>
                                    <QBoton onClick={borrar(l)}>{t("orden.borrar")}</QBoton>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <ul className="LecturasLinea__lista">
                    {lecturas.map((l) => {
                        const fase = textoFase(l.fase);
                        const de = conOrigen ? lugar(l.ubicacionOrigen, l.cajaOrigen, "cajaCajaorigen") : "";
                        const a = conDestino ? lugar(l.ubicacionDestino, l.cajaDestino, "cajaCajadestino") : "";
                        return (
                            <li key={l.id} className="LecturasLinea__lectura">
                                <div className="LecturasLinea__cabecera">
                                    {fase && <QEtiqueta variante={l.fase === "PICK" ? "advertencia" : "exito"}>{fase}</QEtiqueta>}
                                    <strong>{t("orden.cantidadUds", { cantidad: l.cantidad })}</strong>
                                    {l.loteId && <span>{t("orden.loteLoteid", { loteId: l.loteId })}</span>}
                                </div>
                                {de && <div className="LecturasLinea__lugar">{t("orden.lecturaDe", { lugar: de })}</div>}
                                {a && <div className="LecturasLinea__lugar">{t("orden.lecturaA", { lugar: a })}</div>}
                                <div className="LecturasLinea__pie">
                                    <span className="LecturasLinea__fecha">{formatearFechaHoraLectura(l.fechaHora)}</span>
                                    <QBoton variante="borde" tamaño="pequeño" onClick={borrar(l)}>{t("orden.borrar")}</QBoton>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        );
    };
    return Componente;
};

type PropsLinea = { orden: OrdenAlmacen; linea: LineaOrdenAlmacen };
type TamañoBoton = "pequeño" | "mediano";

const VARIANTE_CAMBIO_PEDIDO = {
    ANADIDA: "primario",
    CAMBIADA: "advertencia",
    BORRADA: "error",
} as const;

/** Marca de las líneas añadidas, cambiadas o borradas en el pedido tras generar la salida. */
const MarcaCambioPedido = ({ linea }: { linea: LineaOrdenAlmacen }) => {
    const texto = textoCambioPedido(linea);
    if (!texto || !linea.cambioPedido) return null;
    return <QEtiqueta variante={VARIANTE_CAMBIO_PEDIDO[linea.cambioPedido]}>{texto}</QEtiqueta>;
};

/** Enlace al pedido de venta del que procede la línea. */
const PedidoLinea = ({ linea }: { linea: LineaOrdenAlmacen }) => {
    if (!linea.pedidoVentaId) return null;
    return (
        <span title={linea.cliente ?? undefined}>
            <ValorConEnlace
                href={urlFicha.pedidoVenta(linea.pedidoVentaId)}
                etiqueta={`Abrir pedido ${linea.pedidoVenta ?? linea.pedidoVentaId}`}
            >
                {linea.pedidoVenta ?? linea.pedidoVentaId}
            </ValorConEnlace>
        </span>
    );
};

const varianteProgreso = (hecho: number, prevista: number) =>
    hecho === 0 ? "error" : hecho < prevista ? "advertencia" : "exito";

const CantidadLinea = ({ orden, linea }: PropsLinea) => {
    const prevista = linea.cantidadPrevista;
    const conPick = !!definicionDeLinea(linea, orden, "PICK");
    const conDrop = tieneFaseDrop(linea, orden);
    if (conPick && conDrop) {
        const pick = cantidadHecha(linea, orden, "PICK");
        const drop = cantidadHecha(linea, orden, "DROP");
        return (
            <span style={{ display: "flex", gap: "4px" }}>
                <QEtiqueta variante={varianteProgreso(pick, prevista)}>{tAlmacen("orden.pPickPrevista", { pick, prevista })}</QEtiqueta>
                <QEtiqueta variante={varianteProgreso(drop, prevista)}>{tAlmacen("orden.dDropPrevista", { drop, prevista })}</QEtiqueta>
            </span>
        );
    }
    const hecho = cantidadHecha(linea, orden, conPick ? "PICK" : "DROP");
    return <QEtiqueta variante={varianteProgreso(hecho, prevista)}>{hecho} / {prevista}</QEtiqueta>;
};

/** Una fase de la línea en la tarjeta: lo hecho (P n/N o D n/N) y, debajo, su botón de lectura. */
const ColumnaFase = ({ orden, linea, publicar, fase, conPrefijo }: PropsLinea & {
    publicar: EmitirEvento; fase: "PICK" | "DROP"; conPrefijo: boolean;
}) => {
    const prevista = linea.cantidadPrevista;
    const hecho = cantidadHecha(linea, orden, fase);
    const texto = !conPrefijo
        ? `${hecho} / ${prevista}`
        : fase === "PICK"
          ? tAlmacen("orden.pPickPrevista", { pick: hecho, prevista })
          : tAlmacen("orden.dDropPrevista", { drop: hecho, prevista });
    return (
        <div className="TarjetaLineaOrden__fase">
            <QEtiqueta variante={varianteProgreso(hecho, prevista)}>{texto}</QEtiqueta>
            {fase === "PICK"
                ? <BotonPick orden={orden} linea={linea} publicar={publicar} tamaño="pequeño" />
                : <BotonDrop orden={orden} linea={linea} publicar={publicar} tamaño="pequeño" />}
        </div>
    );
};

const BotonPick = ({ orden, linea, publicar, tamaño }: PropsLinea & { publicar: EmitirEvento; tamaño?: TamañoBoton }) => {
    if (!definicionDeLinea(linea, orden, "PICK")) return null;
    return (
        <QBoton
            tamaño={tamaño}
            deshabilitado={ordenNoEsMia(orden) || cantidadPendiente(linea, orden, "PICK") <= 0}
            onClick={(e) => {
                e?.stopPropagation();
                publicar("lectura_guion_pick_linea_solicitada", linea);
            }}
        >
            {tAlmacen("orden.leerPick")}
        </QBoton>
    );
};

const BotonDrop = ({ orden, linea, publicar, tamaño }: PropsLinea & { publicar: EmitirEvento; tamaño?: TamañoBoton }) => {
    if (!tieneFaseDrop(linea, orden)) return null;
    // Con fase de pick, solo se puede dejar lo que ya se ha recogido.
    const hayRecogido = !tieneFasePick(linea, orden) || (linea.cantidadPick ?? 0) > 0;
    return (
        <QBoton
            tamaño={tamaño}
            deshabilitado={ordenNoEsMia(orden) || !hayRecogido || cantidadPendiente(linea, orden, "DROP") <= 0}
            onClick={(e) => {
                e?.stopPropagation();
                publicar("lectura_guion_drop_linea_solicitada", linea);
            }}
        >
            {tAlmacen("orden.leerDrop")}
        </QBoton>
    );
};

/** Material recogido de más porque el pedido se redujo o se quitó la línea en ventas. */
const AvisoSobrante = ({ linea, publicar, tamaño }: { linea: LineaOrdenAlmacen; publicar: EmitirEvento; tamaño?: TamañoBoton }) => {
    const sobrante = sobranteLinea(linea);
    if (sobrante <= 0) return null;
    return (
        <>
            <QEtiqueta variante="advertencia">
                {tAlmacen("orden.sobranteSobrante", { sobrante })}
            </QEtiqueta>
            <QBoton
                tamaño={tamaño}
                onClick={(e) => {
                    e?.stopPropagation();
                    publicar("devolucion_sobrante_solicitada", linea);
                }}
            >
                {tAlmacen("orden.devolver")}
            </QBoton>
        </>
    );
};

const tarjetaLineaOrden = (orden: OrdenAlmacen, publicar: EmitirEvento) => {
    const Lecturas = ExpansionLecturas(orden, publicar);
    // Con un solo pedido, el pedido va en la cabecera de la orden y la línea solo lleva la marca.
    const variosPedidos = orden.tipo === "SALIDA" && !pedidoUnicoDeOrden(orden);
    const TarjetaLineaOrden = (linea: LineaOrdenAlmacen) => {
        const sgaActivo = plugin("sga") === "activo";
        const ubicaciones = [
            sgaActivo && orden.tipo !== "ENTRADA" && linea.ubicacionOrigen ? tAlmacen("orden.deUbicacionorigen", { ubicacionOrigen: linea.ubicacionOrigen }) : null,
            sgaActivo && orden.tipo !== "SALIDA" && linea.ubicacionDestino ? `A ${linea.ubicacionDestino}` : null,
        ].filter(Boolean).join(" · ");
        const mostrarPedido = variosPedidos && !!linea.pedidoVentaId;
        const mostrarMarca = orden.tipo === "SALIDA" && !!linea.cambioPedido;
        const conPick = !!definicionDeLinea(linea, orden, "PICK");
        const conDrop = tieneFaseDrop(linea, orden);
        const detalles = [ubicaciones, linea.loteId ? tAlmacen("orden.loteLoteid", { loteId: linea.loteId }) : null].filter(Boolean).join(" · ");
        return (
            <QTarjetaGenerica
                key={linea.id}
                arribaIzquierda={
                    <div className="TarjetaLineaOrden__articulo">
                        <strong>{linea.sku} · {linea.articulo}</strong>
                        {(detalles || mostrarPedido || mostrarMarca) && (
                            <span className="TarjetaLineaOrden__info">
                                {mostrarPedido && (
                                    <span>
                                        {tAlmacen("orden.pedido")}{" "}<PedidoLinea linea={linea} />
                                        {linea.cliente ? ` · ${linea.cliente}` : ""}
                                    </span>
                                )}
                                {mostrarMarca && <MarcaCambioPedido linea={linea} />}
                                {detalles && <span>{detalles}</span>}
                            </span>
                        )}
                    </div>
                }
                arribaDerecha={
                    <div className="TarjetaLineaOrden__derecha">
                        {/* Arriba, lejos del "Ver más" del pie, para no pulsar uno por otro. */}
                        <AvisoSobrante linea={linea} publicar={publicar} tamaño="pequeño" />
                        {/* Una columna por fase (cantidad hecha y su botón), no los cuatro en fila. */}
                        <div className="TarjetaLineaOrden__fases">
                            {conPick && <ColumnaFase orden={orden} linea={linea} publicar={publicar} fase="PICK" conPrefijo={conDrop} />}
                            {conDrop && <ColumnaFase orden={orden} linea={linea} publicar={publicar} fase="DROP" conPrefijo={conPick} />}
                            {!conPick && !conDrop && <CantidadLinea orden={orden} linea={linea} />}
                        </div>
                    </div>
                }
                expansion={<Lecturas entidad={linea} />}
            />
        );
    };
    return TarjetaLineaOrden;
};

/** En salidas, la columna Pedido solo aporta si hay líneas de distintos pedidos o alguna con aviso. */
const conColumnaPedido = (orden: OrdenAlmacen): boolean => {
    if (orden.tipo !== "SALIDA") return false;
    const pedidos = new Set(orden.lineas.map((l) => l.pedidoVentaId).filter(Boolean));
    return pedidos.size > 1 || orden.lineas.some((l) => !!textoCambioPedido(l));
};

const metaTablaLineasOrden = (orden: OrdenAlmacen, publicar: EmitirEvento): MetaTabla<LineaOrdenAlmacen> => {
    const sgaActivo = plugin("sga") === "activo";
    return {
        cols: [
            { id: "sku", cabecera: "SKU", enlace: (l: LineaOrdenAlmacen) => urlFicha.articulo(l.sku) },
            { id: "articulo", cabecera: tAlmacen("orden.descripcion"), tipo: "texto" },
            { id: "loteId", cabecera: tAlmacen("orden.lote") },
            ...(conColumnaPedido(orden)
                ? [
                    {
                        id: "pedidoVenta" as const,
                        cabecera: tAlmacen("orden.pedido"),
                        render: (linea: LineaOrdenAlmacen) => (
                            <span style={{ display: "flex", gap: "4px", alignItems: "center", flexWrap: "wrap" }}>
                                <PedidoLinea linea={linea} />
                                <MarcaCambioPedido linea={linea} />
                            </span>
                        ),
                    },
                ]
                : []),
            {
                id: "cantidadPrevista" as const,
                cabecera: tAlmacen("orden.cantidad"),
                tipo: 'numero' as const,
                render: (linea: LineaOrdenAlmacen) => <CantidadLinea orden={orden} linea={linea} />,
            },
            ...(sgaActivo && orden.tipo !== "ENTRADA" ? [{
                id: "ubicacionOrigen" as const, get cabecera() { return tAlmacen("orden.ubiOrigen"); },
                enlace: (l: LineaOrdenAlmacen) => urlFicha.ubicacion(l.idUbicacionOrigen),
            }] : []),
            ...(sgaActivo && orden.tipo !== "ENTRADA" ? [{
                id: "cajaOrigen" as const, cabecera: tAlmacen("orden.lpnOrigen"),
                enlace: (l: LineaOrdenAlmacen) => urlFicha.caja(l.idCajaOrigen),
            }] : []),
            ...(sgaActivo && orden.tipo !== "SALIDA" ? [{
                id: "ubicacionDestino" as const, get cabecera() { return tAlmacen("orden.ubiDestino"); },
                enlace: (l: LineaOrdenAlmacen) => urlFicha.ubicacion(l.idUbicacionDestino),
            }] : []),
            ...(sgaActivo && orden.tipo !== "SALIDA" ? [{
                id: "cajaDestino" as const, cabecera: tAlmacen("orden.lpnDestino"),
                enlace: (l: LineaOrdenAlmacen) => urlFicha.caja(l.idCajaDestino),
            }] : []),
            {
                id: "acciones_sobrante",
                cabecera: "",
                render: (linea: LineaOrdenAlmacen) => <AvisoSobrante linea={linea} publicar={publicar} />,
            },
            {
                id: "acciones_pick",
                cabecera: "",
                render: (linea: LineaOrdenAlmacen) => <BotonPick orden={orden} linea={linea} publicar={publicar} />,
            },
            {
                id: "acciones_drop",
                cabecera: "",
                render: (linea: LineaOrdenAlmacen) => <BotonDrop orden={orden} linea={linea} publicar={publicar} />,
            },
        ],
        expansion: ExpansionLecturas(orden, publicar),
    };
};

export const LineasOrdenLista = ({
    orden,
    lineas,
    seleccionada,
    publicar,
}: {
    orden: OrdenAlmacen;
    lineas: LineaOrdenAlmacen[];
    seleccionada?: string;
    publicar: EmitirEvento;
}) => {
    const setSeleccionada = (linea: LineaOrdenAlmacen) => {
        publicar("linea_seleccionada", linea);
    };

    return (
        <ListadoSemiControlado
            metaTabla={metaTablaLineasOrden(orden, publicar)}
            entidades={lineas}
            totalEntidades={lineas.length}
            cargando={false}
            seleccionada={lineas.find((l) => l.id === seleccionada) ?? null}
            onSeleccion={setSeleccionada}
            criteriaInicial={criteriaDefecto}
            onCriteriaChanged={() => null}
            tarjeta={tarjetaLineaOrden(orden, publicar)}
        />
    );
};
