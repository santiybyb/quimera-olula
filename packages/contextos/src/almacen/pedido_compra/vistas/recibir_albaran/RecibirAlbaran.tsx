import { TipoCajaProv } from "#/almacen/comun/componentes/TipoCajaProv.tsx";
import { Ubicacion } from "#/almacen/comun/componentes/Ubicacion.tsx";
import { Lote, TagLoteOpcion } from "#/almacen/comun/componentes/Lote.tsx";
import { PALET_ID } from "#/almacen/comun/dominio.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useState } from "react";
import { ValorControl } from "@olula/lib/useModelo.ts";
import { LineaNuevaEntradaDesdePedido, LineaPedidoCompra } from "../../diseño.ts";
import { postEntradaDesdePedido } from "../../infraestructura.ts";
import {
    formEntradaVacia,
    metaFormEntrada,
} from "../crear_entrada_desde_pedido/crear_entrada_desde_pedido.ts";
import {
    ConfigPaletSku,
    LineaCajaEntrada,
    LineaEditableEntrada,
    configPaletSkuVacia,
    crearLineaEditableVacia,
    expandirLineaEnCajas,
    inicializarLineaCaja,
    lineaEditableDesdeDetectada,
    metaLineaCajaEntrada,
    metaLineaEditableEntrada,
} from "./recibir_albaran.ts";
import "./RecibirAlbaran.css";
import { tAlmacen, useTAlmacen } from "../../../i18n/index.ts";

/** Pocos muelles de recepción: selector; uno solo: fijo. */
const PRECARGA_MUELLES = { umbral: 10, fijarUnica: true };

// ---------------------------------------------------------------------------
// Paso 1 — fila de detección (cantidad + lote + caducidad)
// ---------------------------------------------------------------------------

const FilaDeteccion = ({
    linea,
    esPrimera,
    diferencia,
    detectada,
    onCambio,
    onAgregar,
    onBorrar,
}: {
    linea: LineaPedidoCompra;
    esPrimera: boolean;
    diferencia: number;
    detectada: LineaEditableEntrada;
    onCambio: (actualizada: LineaEditableEntrada) => void;
    onAgregar?: () => void;
    onBorrar?: () => void;
}) => {
    const { uiProps } = useModelo(
        metaLineaEditableEntrada,
        detectada,
        async (actualizada) => onCambio(actualizada)
    );

    const handleLoteChange = useCallback((opcion: TagLoteOpcion | null) => {
        const registrado = opcion !== null && 'sku' in opcion && opcion.sku !== undefined;
        onCambio({
            ...detectada,
            lote_id: opcion?.valor ?? "",
            caducidad: registrado ? (opcion as TagLoteOpcion).caducidad ?? null : null,
            lote_registrado: registrado,
        });
    }, [detectada, onCambio]);

    const handleCaducidadChange = useCallback((val: string) => {
        onCambio({ ...detectada, caducidad: val || null });
    }, [detectada, onCambio]);

    const t = useTAlmacen();
    const pendiente = linea.cantidad - linea.cantidadRecibida;
    const claseDiferencia =
        diferencia < 0 ? "recibir-faltan" : diferencia > 0 ? "recibir-sobran" : "";

    return (
        <tr className={esPrimera ? undefined : "recibir-fila-extra"}>
            <td className="recibir-titulo recibir-sku">{esPrimera ? linea.sku : ""}</td>
            <td className="recibir-titulo">{esPrimera ? linea.descripcion : ""}</td>
            <td className="recibir-cantidad" data-etiqueta={t("pedido_compra.porRecibir")}>{esPrimera ? pendiente : ""}</td>
            <td className="recibir-cantidad recibir-input" data-etiqueta={t("pedido_compra.detectado")}>
                <QInput label="" {...uiProps("cantidad")} />
            </td>
            <td className="recibir-cantidad recibir-input" data-etiqueta={t("pedido_compra.lote")}>
                {linea.porLotes && (
                    <Lote
                        label=""
                        valor={detectada.lote_id}
                        sku={linea.sku}
                        permitirNuevo={true}
                        onChange={handleLoteChange}
                    />
                )}
            </td>
            <td className="recibir-cantidad recibir-input" data-etiqueta={t("pedido_compra.caducidad")}>
                {linea.porLotes && detectada.lote_id && (
                    detectada.lote_registrado
                        ? <span className="solo-lectura">{detectada.caducidad ?? "—"}</span>
                        : <QInput
                            label=""
                            tipo="fecha"
                            nombre="caducidad"
                            valor={detectada.caducidad ?? ""}
                            onChange={handleCaducidadChange}
                          />
                )}
            </td>
            <td className={`recibir-cantidad ${esPrimera ? claseDiferencia : ""}`} data-etiqueta={t("pedido_compra.diferencia")}>
                {esPrimera ? (diferencia > 0 ? `+${diferencia}` : diferencia) : ""}
            </td>
            <td className="recibir-acciones">
                {onAgregar && <QBoton onClick={onAgregar}>+</QBoton>}
                {onBorrar && <QBoton onClick={onBorrar}>-</QBoton>}
            </td>
        </tr>
    );
};

// ---------------------------------------------------------------------------
// Paso 2 — fila de cabecera de SKU (modo palet)
// ---------------------------------------------------------------------------

const FilaConfigPalet = ({
    linea,
    config,
    idProveedor,
    onCambio,
}: {
    linea: LineaPedidoCompra;
    config: ConfigPaletSku;
    idProveedor: string;
    onCambio: (actualizada: ConfigPaletSku) => void;
}) => {
    const t = useTAlmacen();
    const togglePalet = useCallback(() => {
        onCambio({ ...config, es_palet: !config.es_palet });
    }, [config, onCambio]);

    const cambiarNumPalets = useCallback(
        (valor: string) => {
            const n = parseInt(valor, 10);
            onCambio({ ...config, num_palets: isNaN(n) || n < 1 ? 1 : n });
        },
        [config, onCambio]
    );

    const cambiarSubcaja = useCallback(
        (val: ValorControl) => {
            const id = typeof val === "string" ? val : null;
            onCambio({ ...config, subcaja_compra_id: id || null });
        },
        [config, onCambio]
    );

    return (
        <tr className="recibir-fila-sku">
            <td className="recibir-titulo recibir-sku"><strong>{linea.sku}</strong></td>
            <td className="recibir-titulo"><strong>{linea.descripcion}</strong></td>
            <td colSpan={2} className="recibir-ancho">
                <QBoton
                    onClick={togglePalet}
                    variante={config.es_palet ? "solido" : "borde"}
                >
                    {config.es_palet ? t("pedido_compra.paletizado") : t("pedido_compra.paletizado2")}
                </QBoton>
            </td>
            {config.es_palet && (
                <>
                    <td className="recibir-input">
                        <QInput
                            label={t("pedido_compra.nPalets")}
                            nombre="num_palets"
                            valor={String(config.num_palets)}
                            tipo="numero"
                            onChange={cambiarNumPalets}
                        />
                    </td>
                    <td className="recibir-input recibir-ancho" colSpan={2}>
                        <TipoCajaProv
                            label={t("pedido_compra.cajaInterior")}
                            nombre="subcaja_compra_id"
                            valor={config.subcaja_compra_id ?? ""}
                            idProveedor={idProveedor}
                            idArticulo={linea.articuloId}
                            onChange={cambiarSubcaja}
                            onSeleccionar={(id) => onCambio({ ...config, subcaja_compra_id: id || null })}
                        />
                    </td>
                </>
            )}
        </tr>
    );
};

// ---------------------------------------------------------------------------
// Paso 2 — fila de cajas (modo normal)
// ---------------------------------------------------------------------------

const FilaCaja = ({
    linea,
    esPrimera,
    lineaEditada,
    caja,
    idProveedor,
    onCambio,
}: {
    linea: LineaPedidoCompra;
    esPrimera: boolean;
    lineaEditada: LineaEditableEntrada;
    caja: LineaCajaEntrada;
    idProveedor: string;
    onCambio: (actualizada: LineaCajaEntrada) => void;
}) => {
    const { uiProps, set } = useModelo(
        metaLineaCajaEntrada,
        caja,
        async (actualizada) => onCambio(actualizada)
    );

    const handleSeleccionarTipoCaja = useCallback(
        (id: string, capacidad: number | null) => {
            if (!id) {
                set({ ...caja, tipo_caja_id: id, cantidad_caja: null, num_cajas: null });
                return;
            }
            if (id === PALET_ID) {
                set({ ...caja, tipo_caja_id: id, cantidad_caja: lineaEditada.cantidad, num_cajas: 1 });
                return;
            }
            const cantidad_caja =
                capacidad != null && capacidad > 0 ? capacidad : caja.cantidad_caja;
            const num_cajas =
                cantidad_caja != null && cantidad_caja > 0
                    ? Math.ceil(lineaEditada.cantidad / cantidad_caja)
                    : caja.num_cajas;
            set({ ...caja, tipo_caja_id: id, cantidad_caja, num_cajas });
        },
        [caja, lineaEditada.cantidad, set]
    );

    const t = useTAlmacen();
    return (
        <tr className="recibir-fila-extra">
            <td className="recibir-titulo recibir-sku">{esPrimera ? linea.sku : ""}</td>
            <td className="recibir-titulo">{esPrimera ? linea.descripcion : ""}</td>
            <td data-etiqueta={t("pedido_compra.lote")}>{lineaEditada.lote_id || "—"}</td>
            <td className="recibir-cantidad" data-etiqueta={t("pedido_compra.cantidad")}>{lineaEditada.cantidad}</td>
            <td className="recibir-input recibir-ancho" data-etiqueta={t("pedido_compra.tipoCaja")}>
                <TipoCajaProv
                    label=""
                    nombre="tipo_caja_id"
                    valor={caja.tipo_caja_id}
                    idProveedor={idProveedor}
                    idArticulo={linea.articuloId}
                    onChange={uiProps("tipo_caja_id").onChange}
                    onSeleccionar={handleSeleccionarTipoCaja}
                />
            </td>
            <td className="recibir-cantidad recibir-input" data-etiqueta={t("pedido_compra.cantCaja")}>
                <QInput label="" {...uiProps("cantidad_caja")} />
            </td>
            <td className="recibir-cantidad recibir-input" data-etiqueta={t("pedido_compra.nCajasPalet")}>
                <QInput label="" {...uiProps("num_cajas")} />
            </td>
        </tr>
    );
};

// ---------------------------------------------------------------------------
// Paso 2 — fila de lote (modo palet)
// ---------------------------------------------------------------------------

const FilaLotePalet = ({
    lineaEditada,
    caja,
    numPalets,
    onCambio,
}: {
    lineaEditada: LineaEditableEntrada;
    caja: LineaCajaEntrada;
    numPalets: number;
    onCambio: (actualizada: LineaCajaEntrada) => void;
}) => {
    const paletActual = caja.palet_num;

    return (
        <tr className="recibir-fila-extra">
            <td></td>
            <td></td>
            <td data-etiqueta={tAlmacen("pedido_compra.lote")}>{lineaEditada.lote_id || "—"}</td>
            <td className="recibir-cantidad" data-etiqueta={tAlmacen("pedido_compra.cantidad")}>{lineaEditada.cantidad}</td>
            <td colSpan={3} className="recibir-asignar-palet recibir-ancho" data-etiqueta={tAlmacen("pedido_compra.palet")}>
                {numPalets === 1 ? (
                    <span className="recibir-palet-auto">{tAlmacen("pedido_compra.palet1Auto")}</span>
                ) : (
                    <div className="recibir-botones-palet">
                        {Array.from({ length: numPalets }, (_, i) => i + 1).map((n) => (
                            <QBoton
                                key={n}
                                onClick={() => onCambio({ ...caja, palet_num: n })}
                                variante={paletActual === n ? "solido" : "borde"}
                            >
                                {n}
                            </QBoton>
                        ))}
                    </div>
                )}
            </td>
        </tr>
    );
};

// ---------------------------------------------------------------------------
// Wizard principal
// ---------------------------------------------------------------------------

export const RecibirAlbaran = ({
    publicar,
    pedidoCompraId,
    proveedorId,
    almacenId,
    lineasPedido,
    lineasDetectadas,
}: {
    publicar: EmitirEvento;
    pedidoCompraId: string;
    proveedorId: string;
    /** Almacén del pedido: la ubicación de entrada se elige entre sus muelles. */
    almacenId: string | null;
    lineasPedido: LineaPedidoCompra[];
    lineasDetectadas: LineaNuevaEntradaDesdePedido[];
}) => {
    const t = useTAlmacen();
    const { modelo, uiProps, valido } = useModelo(metaFormEntrada, formEntradaVacia);

    const [paso, setPaso] = useState<1 | 2>(1);

    // ── Estado paso 1 ────────────────────────────────────────────────────────

    const [lineasEditables, setLineasEditables] = useState<LineaEditableEntrada[]>(
        () => lineasDetectadas.map(lineaEditableDesdeDetectada)
    );

    const actualizarLinea = useCallback(
        (actualizada: LineaEditableEntrada) =>
            setLineasEditables((prev) =>
                prev.map((l) => l.rowId === actualizada.rowId ? actualizada : l)
            ),
        []
    );

    const agregarLote = useCallback(
        (linea_pedido_id: string) =>
            setLineasEditables((prev) => [...prev, crearLineaEditableVacia(linea_pedido_id)]),
        []
    );

    const borrarLote = useCallback(
        (rowId: string) =>
            setLineasEditables((prev) => prev.filter((l) => l.rowId !== rowId)),
        []
    );

    const todasCantidadesValidas = lineasEditables.every((l) => l.cantidad > 0);

    const porLotesPorLineaId = new Map(lineasPedido.map((l) => [l.id, l.porLotes]));
    const todosLotesValidos = lineasEditables.every(
        (l) => !porLotesPorLineaId.get(l.linea_pedido_id) || l.lote_id !== ""
    );

    // ── Estado paso 2 ────────────────────────────────────────────────────────

    const [lineasCajas, setLineasCajas] = useState<LineaCajaEntrada[]>([]);
    const [configPalets, setConfigPalets] = useState<Map<string, ConfigPaletSku>>(
        () => new Map(lineasPedido.map((l) => [l.id, configPaletSkuVacia(l.id)]))
    );

    const actualizarCaja = useCallback(
        (actualizada: LineaCajaEntrada) =>
            setLineasCajas((prev) =>
                prev.map((c) => c.rowId === actualizada.rowId ? actualizada : c)
            ),
        []
    );

    // Propagación de config palet a cajas cuando cambia es_palet, num_palets o subcaja_compra_id
    const aplicarConfigPaletAsCajas = useCallback(
        (config: ConfigPaletSku, rowIdsDelSku: string[]) => {
            setLineasCajas((prev) =>
                prev.map((c) => {
                    if (!rowIdsDelSku.includes(c.rowId)) return c;
                    if (!config.es_palet) {
                        return {
                            ...c,
                            tipo_caja_id: "",
                            cantidad_caja: null,
                            num_cajas: null,
                            palet_num: null,
                            subcaja_compra_id: null,
                        };
                    }
                    return {
                        ...c,
                        tipo_caja_id: PALET_ID,
                        cantidad_caja: null,
                        num_cajas: null,
                        // Si solo hay 1 palet, auto-asignar; si hay más, resetear para que el usuario elija
                        palet_num: config.num_palets === 1 ? 1 : null,
                        subcaja_compra_id: config.subcaja_compra_id,
                    };
                })
            );
        },
        []
    );

    const cambiarConfigPalet = useCallback(
        (actualizada: ConfigPaletSku, rowIdsDelSku: string[]) => {
            setConfigPalets((prev) => new Map(prev).set(actualizada.linea_pedido_id, actualizada));
            aplicarConfigPaletAsCajas(actualizada, rowIdsDelSku);
        },
        [aplicarConfigPaletAsCajas]
    );

    const todasCajasValidas = lineasCajas.every((c) => {
        if (c.palet_num !== null) {
            // Modo palet: necesita subcaja y palet_num asignado
            return c.subcaja_compra_id !== null && c.palet_num >= 1;
        }
        return c.tipo_caja_id === "" || (c.cantidad_caja != null && c.cantidad_caja > 0 && c.num_cajas != null && c.num_cajas > 0);
    });

    // ── Navegación wizard ────────────────────────────────────────────────────

    const irAPaso2 = useCallback(() => {
        setLineasCajas(lineasEditables.map(inicializarLineaCaja));
        setPaso(2);
    }, [lineasEditables]);

    // ── Submit ───────────────────────────────────────────────────────────────

    const crear_ = useCallback(async () => {
        const cajasPorRowId = new Map(lineasCajas.map((c) => [c.rowId, c]));
        const lineasExpandidas = lineasEditables.flatMap((linea) => {
            const caja = cajasPorRowId.get(linea.rowId)!;
            return expandirLineaEnCajas(linea, caja);
        });
        const id = await postEntradaDesdePedido({
            pedidoCompraId,
            ubicacionId: modelo.ubicacionId,
            lineas: lineasExpandidas,
        });
        publicar("entrada_creada", id);
    }, [modelo.ubicacionId, pedidoCompraId, lineasEditables, lineasCajas, publicar]);

    const cancelar_ = useCallback(
        () => publicar("leer_albaran_cancelado"),
        [publicar]
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    // ── Grupos por línea de pedido (compartido entre pasos) ──────────────────

    const editablesPorLineaId = new Map<string, LineaEditableEntrada[]>();
    for (const l of lineasEditables) {
        const grupo = editablesPorLineaId.get(l.linea_pedido_id) ?? [];
        editablesPorLineaId.set(l.linea_pedido_id, [...grupo, l]);
    }

    const cajasPorRowId = new Map(lineasCajas.map((c) => [c.rowId, c]));

    // ── Render ───────────────────────────────────────────────────────────────

    return (
        <QModal
            abierto={true}
            nombre="recibirAlbaran"
            titulo={paso === 1 ? t("pedido_compra.recibirAlbaran12") : t("pedido_compra.cajasDestino22")}
            onCerrar={cancelar}
        >
            <div className="recibir-albaran">

                {paso === 1 && (
                    <table className="recibir-tabla">
                        <thead>
                            <tr>
                                <th>{t("pedido_compra.sku")}</th>
                                <th>{t("pedido_compra.descripcion")}</th>
                                <th>{t("pedido_compra.porRecibir")}</th>
                                <th>{t("pedido_compra.detectado")}</th>
                                <th>{t("pedido_compra.lote")}</th>
                                <th>{t("pedido_compra.caducidad")}</th>
                                <th>{t("pedido_compra.diferencia")}</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {lineasPedido.flatMap((linea) => {
                                const grupo = editablesPorLineaId.get(linea.id) ?? [];
                                if (grupo.length === 0) return [];

                                const pendiente = linea.cantidad - linea.cantidadRecibida;
                                const totalDetectado = grupo.reduce((s, e) => s + e.cantidad, 0);
                                const diferencia = totalDetectado - pendiente;

                                return grupo.map((editable, idx) => (
                                    <FilaDeteccion
                                        key={editable.rowId}
                                        linea={linea}
                                        esPrimera={idx === 0}
                                        diferencia={diferencia}
                                        detectada={editable}
                                        onCambio={actualizarLinea}
                                        onAgregar={linea.porLotes ? () => agregarLote(linea.id) : undefined}
                                        onBorrar={linea.porLotes && idx > 0 ? () => borrarLote(editable.rowId) : undefined}
                                    />
                                ));
                            })}
                        </tbody>
                    </table>
                )}

                {paso === 2 && (
                    <>
                        <table className="recibir-tabla">
                            <thead>
                                <tr>
                                    <th>{t("pedido_compra.sku")}</th>
                                    <th>{t("pedido_compra.descripcion")}</th>
                                    <th>{t("pedido_compra.lote")}</th>
                                    <th>{t("pedido_compra.cantidad")}</th>
                                    <th>{t("pedido_compra.tipoCaja")}</th>
                                    <th>{t("pedido_compra.cantCaja")}</th>
                                    <th>{t("pedido_compra.nCajasPalet")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lineasPedido.flatMap((linea) => {
                                    const grupo = editablesPorLineaId.get(linea.id) ?? [];
                                    if (grupo.length === 0) return [];
                                    const config = configPalets.get(linea.id)!;
                                    const rowIdsDelSku = grupo.map((e) => e.rowId);

                                    const filaConfig = (
                                        <FilaConfigPalet
                                            key={`config-${linea.id}`}
                                            linea={linea}
                                            config={config}
                                            idProveedor={proveedorId}
                                            onCambio={(c) => cambiarConfigPalet(c, rowIdsDelSku)}
                                        />
                                    );

                                    const filasCaja = grupo.map((editada) => {
                                        const caja = cajasPorRowId.get(editada.rowId);
                                        if (!caja) return null;

                                        if (config.es_palet) {
                                            return (
                                                <FilaLotePalet
                                                    key={editada.rowId}
                                                    lineaEditada={editada}
                                                    caja={caja}
                                                    numPalets={config.num_palets}
                                                    onCambio={actualizarCaja}
                                                />
                                            );
                                        }

                                        return (
                                            <FilaCaja
                                                key={editada.rowId}
                                                linea={linea}
                                                esPrimera={false}
                                                lineaEditada={editada}
                                                caja={caja}
                                                idProveedor={proveedorId}
                                                onCambio={actualizarCaja}
                                            />
                                        );
                                    });

                                    return [filaConfig, ...filasCaja];
                                })}
                            </tbody>
                        </table>

                        <quimera-formulario>
                            <Ubicacion
                                label={t("pedido_compra.ubicacionDeEntrada")}
                                funcionZona="RECEPCION"
                                almacenId={almacenId}
                                precargar={PRECARGA_MUELLES}
                                {...uiProps("ubicacionId")}
                            />
                        </quimera-formulario>
                    </>
                )}
            </div>

            <div className="botones maestro-botones">
                {paso === 1 && (
                    <>
                        <QBoton onClick={cancelar} variante='borde'>
                            {t("pedido_compra.cancelar")}
                        </QBoton>
                        <QBoton onClick={irAPaso2} deshabilitado={!todasCantidadesValidas || !todosLotesValidos}>
                            {t("pedido_compra.siguiente")}
                        </QBoton>
                    </>
                )}
                {paso === 2 && (
                    <>
                        <QBoton onClick={() => setPaso(1)} variante='borde'>
                            {t("pedido_compra.atras")}
                        </QBoton>
                        <QBoton onClick={crear} deshabilitado={!valido || !todasCajasValidas}>
                            {t("pedido_compra.crearEntrada")}
                        </QBoton>
                    </>
                )}
            </div>
        </QModal>
    );
};
