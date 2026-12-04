import { Cliente } from "#/ventas/comun/componentes/cliente.tsx";
import { Familia } from "#/almacen/comun/componentes/Familia.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { OpcionArticuloFabricado, SelectorArticuloFabricado } from "../../articulo/SelectorArticuloFabricado.tsx";
import { CampoFecha } from "../../comun/componentes/CampoFecha.tsx";
import { comoBooleano, fechaDdMmAaaa } from "../../comun/dominio.ts";
import { getConfigProduccion } from "../../config/infraestructura.ts";
import { SelectorPedidoCliente } from "../../orden/detalle/SelectorPedidoCliente.tsx";
import { cantidadDesdeTexto, formatearCantidad } from "../../orden/dominio.ts";
import { FilaPropuesta, FiltrosNecesidades, OrdenesGeneradas } from "../diseño.ts";
import {
    erroresSeleccion,
    filasAGenerar,
    filasTrasBuscar,
    filtraPorPedido,
    filtrosNecesidadesIniciales,
    motivoAFabricarNoValido,
    motivoFiltrosNoValidos,
    necesidadManual,
    noLanzables,
    ordenesPropuestas,
    OrdenRejilla,
    ORDENES_REJILLA,
    ordenarFilas,
    seleccionadas,
    TIPOS_FECHA,
} from "../dominio.ts";
import { getNecesidades, postGenerarOrdenes } from "../infraestructura.ts";
import { RejillaNecesidades } from "./RejillaNecesidades.tsx";
import "./GenerarOrdenes.css";
import { tProduccion, useTProduccion } from "../../i18n/index.ts";

type InfoBusqueda = { total: number; pedidoCompleto: boolean; aFaltas: boolean; almacenId: string };
type LineaManual = { articulo: OpcionArticuloFabricado | null; cantidad: string };

const textoSeGeneraran = (n: number): string =>
    n === 1 ? tProduccion("necesidad.seGenerara1") : tProduccion("necesidad.seGeneraranN", { n });

const lineaManualVacia: LineaManual = { articulo: null, cantidad: "" };

/**
 * Producción > Generar órdenes de producción (F6): busca las necesidades (pedidos pendientes,
 * stock bajo mínimo y sus semielaborados), deja elegir filas y cantidades y genera una orden
 * por artículo de golpe, opcionalmente lanzadas. Nada se crea hasta pulsar «Generar».
 */
export const GenerarOrdenes = () => {
    const t = useTProduccion();
    const { intentar } = useContext(ContextoError);
    const [filtros, setFiltros] = useState<FiltrosNecesidades>(() => filtrosNecesidadesIniciales());
    const [info, setInfo] = useState<InfoBusqueda | null>(null);
    const [filas, setFilas] = useState<FilaPropuesta[]>([]);
    const [orden, setOrden] = useState<OrdenRejilla>("busqueda");
    const [buscando, setBuscando] = useState(false);
    const [manual, setManual] = useState<LineaManual>(lineaManualVacia);
    const [numeroManual, setNumeroManual] = useState(1);
    const [fechaFabricacion, setFechaFabricacion] = useState("");
    const [confirmando, setConfirmando] = useState<{ lanzar: boolean } | null>(null);
    const [generadas, setGeneradas] = useState<(OrdenesGeneradas & { lanzar: boolean }) | null>(null);

    // «Cantidad completa del pedido» empieza como la configuración (si no se puede leer, lo decide el servidor).
    useEffect(() => {
        getConfigProduccion()
            .then((c) => setFiltros((f) => (f.pedidoCompleto === null ? { ...f, pedidoCompleto: c.pedidoCompleto } : f)))
            .catch(() => undefined);
    }, []);

    const cambiar = <K extends keyof FiltrosNecesidades>(campo: K, valor: FiltrosNecesidades[K]) =>
        setFiltros((f) => ({ ...f, [campo]: valor }));

    const motivoFiltros = motivoFiltrosNoValidos(filtros);

    const buscar = useCallback(async (anteriores: FilaPropuesta[]) => {
        setBuscando(true);
        try {
            const respuesta = await intentar(() => getNecesidades(filtros));
            setInfo({ total: respuesta.total, pedidoCompleto: respuesta.pedidoCompleto, aFaltas: respuesta.aFaltas, almacenId: respuesta.almacenId });
            setFiltros((f) => (f.pedidoCompleto === null ? { ...f, pedidoCompleto: respuesta.pedidoCompleto } : f));
            setFilas(filasTrasBuscar(anteriores, respuesta.datos));
        } catch {
            // `intentar` ya muestra el error (400: filtros no válidos).
        } finally {
            setBuscando(false);
        }
    }, [filtros, intentar]);

    const crearLinea = () => {
        const cantidad = cantidadDesdeTexto(manual.cantidad);
        if (!manual.articulo || cantidad === null || motivoAFabricarNoValido(manual.cantidad)) return;
        const a = manual.articulo.articulo;
        setFilas((fs) => [...fs, necesidadManual({ id: a.id, descripcion: a.descripcion, tipoProcesoId: a.tipoProcesoId }, cantidad, numeroManual)]);
        setNumeroManual((n) => n + 1);
        setManual(lineaManualVacia);
    };

    const generar = async (lanzar: boolean) => {
        setConfirmando(null);
        try {
            const resultado = await intentar(() => postGenerarOrdenes({ filas: filasAGenerar(filas), lanzar, fechaFabricacion }));
            setGeneradas({ ...resultado, lanzar });
            // Lo generado ya está cubierto: se vuelve a buscar sin selección ni líneas manuales.
            setFilas([]);
            if (info) await buscar([]);
        } catch {
            // 400/409: no se ha creado nada; `intentar` muestra el motivo.
        }
    };

    const propuestas = useMemo(() => ordenesPropuestas(filas), [filas]);
    const errores = useMemo(() => erroresSeleccion(filas), [filas]);
    const sinLanzar = noLanzables(propuestas);
    const filasOrdenadas = useMemo(() => ordenarFilas(filas, orden), [filas, orden]);
    const puedeGenerar = propuestas.length > 0 && errores.length === 0;
    const motivoManual = manual.cantidad ? motivoAFabricarNoValido(manual.cantidad) : null;
    const soloPedidos = filtraPorPedido(filtros);

    return (
        <div className="GenerarOrdenes">
            <h2>{t("necesidad.titulo")}</h2>

            <section className="filtros-generar" aria-label={t("necesidad.filtrosBusqueda")}>
                <quimera-formulario>
                    <Familia valor={filtros.familiaId} onChange={(o) => cambiar("familiaId", o?.valor ?? "")} />
                    <SelectorArticuloFabricado label={t("necesidad.referenciaDesde")} nombre="referenciaDesde" valor={filtros.referenciaDesde}
                        onChange={(o) => cambiar("referenciaDesde", o?.valor ?? "")} />
                    <SelectorArticuloFabricado label={t("necesidad.referenciaHasta")} nombre="referenciaHasta" valor={filtros.referenciaHasta}
                        onChange={(o) => cambiar("referenciaHasta", o?.valor ?? "")} />
                    <SelectorPedidoCliente valor={filtros.pedidoId} clienteId={filtros.clienteId || undefined}
                        onChange={(o) => cambiar("pedidoId", o?.valor ?? "")} />
                    <Cliente valor={filtros.clienteId} opcional onChange={(o) => cambiar("clienteId", o?.valor ?? "")} />
                    <QSelect label={t("necesidad.tipoFecha")} nombre="tipoFecha" valor={filtros.tipoFecha} opciones={TIPOS_FECHA}
                        onChange={(o) => cambiar("tipoFecha", (o?.valor ?? "pedido") as FiltrosNecesidades["tipoFecha"])} />
                    <CampoFecha label={t("necesidad.fechaDesde")} nombre="fechaDesde" valor={filtros.fechaDesde} opcional
                        onChange={(v) => cambiar("fechaDesde", v)} />
                    <CampoFecha label={t("necesidad.fechaHasta")} nombre="fechaHasta" valor={filtros.fechaHasta} opcional
                        onChange={(v) => cambiar("fechaHasta", v)} />
                </quimera-formulario>
                <div className="opciones-generar">
                    <QCheckbox label={t("necesidad.buscarEnPedidos")} nombre="enPedidos" valor={filtros.enPedidos}
                        onChange={(v) => cambiar("enPedidos", comoBooleano(v))} />
                    <QCheckbox label={t("necesidad.cantidadCompleta")} nombre="pedidoCompleto" valor={!!filtros.pedidoCompleto}
                        onChange={(v) => cambiar("pedidoCompleto", comoBooleano(v))} />
                    <QCheckbox label={t("necesidad.buscarEnStock")} nombre="enStock" valor={filtros.enStock || filtros.bajoMinimo}
                        deshabilitado={filtros.bajoMinimo} onChange={(v) => cambiar("enStock", comoBooleano(v))} />
                    <QCheckbox label={t("necesidad.bajoMinimo")} nombre="bajoMinimo" valor={filtros.bajoMinimo}
                        onChange={(v) => cambiar("bajoMinimo", comoBooleano(v))} />
                    <QCheckbox label={t("necesidad.incluirComponentes")} nombre="incluirComponentes" valor={filtros.incluirComponentes}
                        onChange={(v) => cambiar("incluirComponentes", comoBooleano(v))} />
                </div>
                {soloPedidos && (filtros.enStock || filtros.bajoMinimo) && (
                    <p className="nota-generar">{t("necesidad.soloPedidos")}</p>
                )}
                <div className="maestro-botones">
                    <QBoton onClick={() => buscar(filas)} deshabilitado={!!motivoFiltros || buscando}>
                        {buscando ? t("necesidad.buscando") : t("necesidad.buscar")}
                    </QBoton>
                    {motivoFiltros && <span className="aviso-generar" role="alert">{motivoFiltros}</span>}
                </div>
            </section>

            <section className="necesidades-generar" aria-label={t("necesidad.necesidades")}>
                <div className="cabecera-necesidades">
                    <h3>{t("necesidad.necesidades")}</h3>
                    {info && (
                        <span className="nota-generar">
                            {t("necesidad.encontradas", { total: info.total, seleccionadas: seleccionadas(filas).length })}
                            {info.almacenId ? t("necesidad.almacen", { almacen: info.almacenId }) : ""}
                            {info.pedidoCompleto ? t("necesidad.conCantidadCompleta") : t("necesidad.loQueFalta")}
                        </span>
                    )}
                    <QSelect label={t("necesidad.ordenarPor")} nombre="ordenRejilla" valor={orden} opciones={ORDENES_REJILLA} condensado
                        onChange={(o) => setOrden((o?.valor ?? "busqueda") as OrdenRejilla)} />
                </div>
                <RejillaNecesidades filas={filasOrdenadas} todas={filas} conAFaltas={!!info?.aFaltas} cambiar={setFilas} />

                <div className="crear-linea" aria-label={t("necesidad.crearLinea")}>
                    <SelectorArticuloFabricado label={t("necesidad.crearLineaArticulo")} nombre="articuloManual"
                        valor={manual.articulo?.valor ?? ""} descripcion={manual.articulo?.descripcion}
                        onChange={(o) => setManual((m) => ({ ...m, articulo: o }))} />
                    <QInput label={t("necesidad.cantidad")} nombre="cantidadManual" valor={manual.cantidad}
                        erroneo={!!motivoManual} textoValidacion={motivoManual ?? ""}
                        onChange={(v) => setManual((m) => ({ ...m, cantidad: v }))} />
                    <QBoton variante="borde" onClick={crearLinea}
                        deshabilitado={!manual.articulo || !manual.cantidad || !!motivoManual}>
                        {t("necesidad.crearLinea")}
                    </QBoton>
                </div>
            </section>

            <section className="resumen-generar" aria-label={t("necesidad.resumen")}>
                <h3>{textoSeGeneraran(propuestas.length)}</h3>
                {propuestas.length > 0 && (
                    <table className="tabla-generar tabla-resumen">
                        <thead>
                            <tr><th>{t("necesidad.articulo")}</th><th className="num">{t("necesidad.cantidad")}</th><th className="num">{t("necesidad.filas")}</th><th>{t("necesidad.pedidos")}</th><th>{t("necesidad.lanzable")}</th></tr>
                        </thead>
                        <tbody>
                            {propuestas.map((o) => (
                                <tr key={o.articuloId} className={o.lanzable ? "" : "no-lanzable"}>
                                    <td>{o.articuloId} - {o.descripcion}</td>
                                    <td className="num">{formatearCantidad(o.cantidad)}</td>
                                    <td className="num">{o.filas}</td>
                                    <td>{o.pedidos.join(", ")}</td>
                                    <td>{o.lanzable ? t("comun.si") : t("comun.no")}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {errores.length > 0 && (
                    <ul className="aviso-generar" role="alert">{errores.map((e) => <li key={e}>{e}</li>)}</ul>
                )}
                <div className="acciones-generar">
                    <CampoFecha label={t("necesidad.fechaFabricacion")} nombre="fechaFabricacion" valor={fechaFabricacion} opcional
                        onChange={(v) => setFechaFabricacion(v)} />
                    <QBoton deshabilitado={!puedeGenerar} onClick={() => setConfirmando({ lanzar: false })}>{t("necesidad.generar")}</QBoton>
                    <QBoton deshabilitado={!puedeGenerar || sinLanzar.length > 0} onClick={() => setConfirmando({ lanzar: true })}>
                        {t("necesidad.generarYLanzar")}
                    </QBoton>
                </div>
                {sinLanzar.length > 0 && (
                    <p className="nota-generar">
                        {t("necesidad.noSePuedenLanzar", { articulos: sinLanzar.join(", ") })}
                    </p>
                )}
            </section>

            {generadas && (
                <section className="generadas" aria-label={t("necesidad.ordenesGeneradas")}>
                    <h3>
                        {generadas.ordenes.length === 1
                            ? (generadas.lanzar ? t("necesidad.ordenGeneradaLanzada") : t("necesidad.ordenGenerada"))
                            : t(generadas.lanzar ? "necesidad.nOrdenesGeneradasLanzadas" : "necesidad.nOrdenesGeneradas", { n: generadas.ordenes.length })}
                    </h3>
                    <ul>
                        {generadas.ordenes.map((o) => (
                            <li key={o.id}>
                                <Link to={`/produccion/ordenes?id=${encodeURIComponent(o.id)}`}>{o.id}</Link>
                                {" · "}
                                {o.lotes.map((l) => t("necesidad.loteGenerado", { articulo: l.articuloId, cantidad: formatearCantidad(l.cantidad), lote: l.id, fecha: fechaDdMmAaaa(l.fechaFabricacion) })).join("; ")}
                                {o.pedidoId ? t("necesidad.pedidoN", { pedido: o.pedidoId }) : ""}
                            </li>
                        ))}
                    </ul>
                    <QBoton variante="texto" onClick={() => setGeneradas(null)}>{t("necesidad.cerrar")}</QBoton>
                </section>
            )}

            {confirmando && (
                <QModalConfirmacion
                    nombre="confirmarGenerarOrdenes"
                    abierto={true}
                    titulo={confirmando.lanzar ? t("necesidad.generarYLanzar") : t("necesidad.generarOrdenes")}
                    mensaje={t(
                        !confirmando.lanzar ? "necesidad.confirmar"
                            : propuestas.length === 1 ? "necesidad.confirmarLanzar1" : "necesidad.confirmarLanzarN",
                        {
                            seGeneraran: textoSeGeneraran(propuestas.length),
                            detalle: propuestas.map((o) => `${o.articuloId}: ${formatearCantidad(o.cantidad)}`).join(", "),
                        })}
                    labelAceptar={confirmando.lanzar ? t("necesidad.generarYLanzar") : t("necesidad.generar")}
                    onCerrar={() => setConfirmando(null)}
                    onAceptar={() => generar(confirmando.lanzar)}
                />
            )}
        </div>
    );
};
