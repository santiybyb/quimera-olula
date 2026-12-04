import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { ImprimirEtiquetasLote } from "#/almacen/lote/etiqueta/ImprimirEtiquetasLote.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { MouseEvent, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { SelectorCentroCoste } from "../../centro_coste/SelectorCentroCoste.tsx";
import { formatearCantidad } from "../../orden/dominio.ts";
import { etiquetaEstadoTarea, textoInicialFinal } from "../../tarea/dominio.ts";
import { ConsumosTramo } from "../consumos/ConsumosTramo.tsx";
import { ConfigTerminal, TareaTerminal, TramoTerminal } from "../diseño.ts";
import {
    accionTerminal,
    atajoOperario,
    atajoTarea,
    cantidadPendienteTarea,
    CLAVE_CENTRO_PUESTO,
    estadoTerminalInicial,
    formatearCodigoTarea,
    motivoOperarioNoValido,
    nombreEtiquetaTarea,
    preguntarEtiqueta,
    textoError,
    transicionTerminal,
} from "../dominio.ts";
import {
    getConfigTerminal,
    getEtiquetaTarea,
    getTareaTerminal,
    getTrabajadorPorCodigo,
    postDeshacerTarea,
    postIniciarTarea,
} from "../infraestructura.ts";
import { LectorCodigo } from "../lector/LectorCodigo.tsx";
import { ListaTareasTerminal } from "../lista/ListaTareasTerminal.tsx";
import { TramosTarea } from "../tramos/TramosTarea.tsx";
import "./TerminalProduccion.css";
import { tProduccion, useTProduccion } from "#/produccion/i18n/index.ts";

const CLAVE_MANTENER = "olula.produccion.terminal.mantener_operario";
const CLAVE_LISTA = "olula.produccion.terminal.lista";

// El almacenamiento del navegador puede no estar disponible (modo privado, bloqueado): se ignora.
const leerLocal = (clave: string): string | null => {
    try {
        return window.localStorage.getItem(clave);
    } catch {
        return null;
    }
};
const guardarLocal = (clave: string, valor: string) => {
    try {
        if (valor) window.localStorage.setItem(clave, valor);
        else window.localStorage.removeItem(clave);
    } catch {
        // Sin almacenamiento: no se recuerda.
    }
};

/** Mientras no se lee la configuración, la de Eneboo sin plugin. */
const CONFIG_DEFECTO: ConfigTerminal = {
    usarTramos: false, mostrarFormulario: false, controlTiempo: false, decimales: 2, maximoTramo: null, permiteDeshacer: true,
};

/**
 * Producción > Terminal de planta (F7, `pr_masterterminal` de produccion4): a pantalla completa,
 * para lector de código de barras (campo siempre enfocado + Enter) y teclado numérico. Se lee
 * el operario, luego la tarea; según su estado se inicia o se abre la pantalla de consumos para
 * declarar un tramo (pausar o terminar). Panel de tramos de la tarea, deshacer la última tarea
 * procesada y lista lateral de tareas del centro del puesto.
 */
export const TerminalProduccion = () => {
    const t = useTProduccion();
    const navegar = useNavigate();
    const [estado, enviar] = useReducer(transicionTerminal, undefined, () =>
        estadoTerminalInicial(leerLocal(CLAVE_MANTENER) === "true"));
    const [config, setConfig] = useState<ConfigTerminal>(CONFIG_DEFECTO);
    const [codigoOperario, setCodigoOperario] = useState("");
    const [codigoTarea, setCodigoTarea] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const [version, setVersion] = useState(0);
    const [centro, setCentro] = useState(() => leerLocal(CLAVE_CENTRO_PUESTO) ?? "");
    const [conLista, setConLista] = useState(() => leerLocal(CLAVE_LISTA) !== "false");
    const [verPuesto, setVerPuesto] = useState(false);
    const [deshaciendo, setDeshaciendo] = useState(false);
    /** Tarea final recién declarada de la que se ofrece imprimir la etiqueta del lote. */
    const [etiqueta, setEtiqueta] = useState<{ id: string; loteId: string } | null>(null);
    const refOperario = useRef<HTMLInputElement>(null);
    const refTarea = useRef<HTMLInputElement>(null);
    const refRaiz = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getConfigTerminal()
            .then(setConfig)
            .catch((e) => enviar({ tipo: "error", texto: tProduccion("terminal.errLeerConfig", { error: textoError(e) }) }));
    }, []);

    const enfocar = useCallback(() => {
        setTimeout(() => {
            if (estado.paso === "operario") refOperario.current?.focus();
            else if (estado.paso === "tarea") refTarea.current?.focus();
        }, 0);
    }, [estado.paso]);

    // Foco de vuelta al lector tras cada cambio de paso o mensaje.
    useEffect(() => {
        if (!ocupado && !deshaciendo && !etiqueta) enfocar();
    }, [estado.paso, estado.mensaje, estado.tarea?.id, ocupado, deshaciendo, etiqueta, enfocar]);

    const recargar = () => setVersion((v) => v + 1);
    const error = (texto: string) => enviar({ tipo: "error", texto });

    const limpiar = () => {
        setCodigoOperario("");
        setCodigoTarea("");
        enviar({ tipo: "limpiar" });
    };

    const leerOperario = async (texto: string) => {
        const codigo = texto.trim();
        if (!codigo) return;
        setOcupado(true);
        try {
            const t = await getTrabajadorPorCodigo(codigo);
            const motivo = motivoOperarioNoValido(t);
            if (motivo) error(motivo);
            else enviar({ tipo: "operario_leido", codigo: t.codigo || codigo, nombre: t.nombre });
        } catch (e) {
            error(textoError(e));
        } finally {
            setCodigoOperario("");
            setOcupado(false);
        }
    };

    const ejecutar = async (tarea: TareaTerminal) => {
        const accion = accionTerminal(tarea, config);
        if (accion.tipo === "ninguna") return error(accion.motivo);
        if (accion.tipo === "consumos") return enviar({ tipo: "abrir_consumos", modo: { tipo: "declarar" } });
        if (!estado.operario) return;
        setOcupado(true);
        try {
            await postIniciarTarea(tarea.id, estado.operario.codigo);
            const despues = await getTareaTerminal(tarea.id).catch(() => null);
            const terminada = despues?.estado === "TERMINADA";
            const texto = terminada
                ? t("terminal.tareaIniciadaYTerminada", { tarea: tarea.id })
                : tarea.estado === "EN PAUSA"
                    ? t("terminal.tareaReanudada", { tarea: tarea.id })
                    : t("terminal.tareaIniciada", { tarea: tarea.id });
            enviar({ tipo: "procesada", tarea: { id: tarea.id, descripcion: tarea.descripcion }, texto });
            if (preguntarEtiqueta(tarea, terminada ? "terminada_en_un_paso" : "iniciada")) {
                setEtiqueta({ id: tarea.id, loteId: tarea.loteId });
            }
            setCodigoTarea("");
            recargar();
        } catch (e) {
            error(textoError(e));
        } finally {
            setOcupado(false);
        }
    };

    const leerTarea = async (texto: string) => {
        const codigo = formatearCodigoTarea(texto);
        // Enter sin código o con la misma tarea: su acción.
        if (estado.tarea && (codigo === "" || codigo === estado.tarea.id)) {
            setCodigoTarea("");
            return ejecutar(estado.tarea);
        }
        if (!codigo) return;
        if (!estado.operario) return error(t("terminal.leaPrimeroOperario"));
        setOcupado(true);
        try {
            const tarea = await getTareaTerminal(codigo);
            enviar({ tipo: "tarea_leida", tarea });
            const accion = accionTerminal(tarea, config);
            if (accion.tipo === "ninguna") enviar({ tipo: "aviso", texto: accion.motivo });
        } catch (e) {
            error((e as { estado?: number }).estado === 404 ? t("terminal.tareaNoExiste", { tarea: codigo }) : textoError(e));
        } finally {
            setCodigoTarea("");
            setOcupado(false);
        }
    };

    const elegirDeLista = (id: string) => {
        if (!estado.operario) return error(t("terminal.leaPrimeroOperario"));
        void leerTarea(id);
    };

    const recargarTarea = async () => {
        if (!estado.tarea) return;
        try {
            enviar({ tipo: "tarea_recargada", tarea: await getTareaTerminal(estado.tarea.id) });
        } catch {
            // Se queda la que había.
        }
    };

    const trasConsumos = (envio: "pausar" | "terminar" | "guardar", cantidad: number) => {
        const tarea = estado.tarea;
        if (!tarea) return;
        const c = formatearCantidad(cantidad);
        recargar();
        if (envio === "guardar") {
            enviar({ tipo: "exito", texto: t("terminal.tramoCambiado", { tarea: tarea.id, cantidad: c }) });
            void recargarTarea();
            return;
        }
        const texto = envio === "terminar"
            ? t(config.usarTramos ? "terminal.tareaTerminadaTramo" : "terminal.tareaTerminadaCantidad", { tarea: tarea.id, cantidad: c })
            : t("terminal.tramoDeclaradoEnPausa", { cantidad: c, tarea: tarea.id });
        enviar({ tipo: "procesada", tarea: { id: tarea.id, descripcion: tarea.descripcion }, texto });
        if (preguntarEtiqueta(tarea, envio)) setEtiqueta({ id: tarea.id, loteId: tarea.loteId });
    };

    const editarTramo = (tramo: TramoTerminal) => enviar({ tipo: "abrir_consumos", modo: { tipo: "editar", tramo } });

    const deshacer = async () => {
        const ultima = estado.ultima;
        setDeshaciendo(false);
        if (!ultima) return;
        setOcupado(true);
        try {
            await postDeshacerTarea(ultima.id);
            enviar({ tipo: "deshecha", texto: t("terminal.tareaDeshecha", { tarea: ultima.id }) });
            recargar();
        } catch (e) {
            error(textoError(e));
        } finally {
            setOcupado(false);
        }
    };

    const cambiarMantener = (valor: boolean) => {
        guardarLocal(CLAVE_MANTENER, valor ? "true" : "");
        enviar({ tipo: "mantener_operario", valor });
    };

    const cambiarCentro = (valor: string) => {
        setCentro(valor);
        guardarLocal(CLAVE_CENTRO_PUESTO, valor);
    };

    const alternarLista = () => {
        setConLista((v) => {
            guardarLocal(CLAVE_LISTA, v ? "false" : "true");
            return !v;
        });
    };

    const pantallaCompleta = () => {
        try {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void refRaiz.current?.requestFullscreen();
        } catch {
            // El navegador no lo permite.
        }
    };

    // Pulsar en una zona vacía devuelve el foco al lector.
    const pulsarFondo = (e: MouseEvent) => {
        const t = e.target as HTMLElement;
        if (!t.closest("input, button, select, textarea, label, a, dialog")) enfocar();
    };

    const tarea = estado.tarea;
    const accion = tarea ? accionTerminal(tarea, config) : null;

    // En el `body` y no dentro de la plantilla: su contenedor limita los `position: fixed`.
    return createPortal(
        <div className="TerminalProduccion" ref={refRaiz} onClick={pulsarFondo}>
            <header className="barra-terminal">
                <h1>{t("terminal.terminalDeProduccion")}</h1>
                <span className="puesto">{centro ? t("terminal.puestoN", { centro }) : t("terminal.todosLosCentros")}</span>
                <span className="modo">{config.usarTramos ? t("terminal.conTramos") : t("terminal.sinTramos")}</span>
                <div className="botones-barra">
                    {config.permiteDeshacer && estado.ultima && (
                        <button type="button" className="boton-terminal aviso" disabled={ocupado || estado.paso === "consumos"} onClick={() => setDeshaciendo(true)}>
                            {t("terminal.deshacerN", { tarea: estado.ultima.id })}
                        </button>
                    )}
                    <button type="button" className="boton-terminal secundario" aria-pressed={conLista} onClick={alternarLista}>{t("terminal.tareas")}</button>
                    <button type="button" className="boton-terminal secundario" aria-pressed={verPuesto} onClick={() => setVerPuesto((v) => !v)}>{t("terminal.puesto")}</button>
                    <button type="button" className="boton-terminal secundario" onClick={pantallaCompleta}>{t("terminal.pantallaCompleta")}</button>
                    <button type="button" className="boton-terminal secundario" onClick={() => navegar("/")}>{t("terminal.salir")}</button>
                </div>
            </header>

            {verPuesto && (
                <div className="puesto-terminal">
                    <SelectorCentroCoste
                        label={t("terminal.centroDelPuesto")}
                        nombre="centroPuesto"
                        valor={centro}
                        onChange={(opcion) => cambiarCentro(opcion?.valor ?? "")}
                    />
                    <span className="nota-consumos">{t("terminal.notaPuesto")}</span>
                </div>
            )}

            {estado.mensaje && (
                <div className={`mensaje-terminal ${estado.mensaje.tipo}`} role={estado.mensaje.tipo === "error" ? "alert" : "status"}>
                    <span>{estado.mensaje.texto}</span>
                    <button type="button" className="cerrar-mensaje" aria-label={t("terminal.cerrarMensaje")} onClick={() => enviar({ tipo: "limpiar_mensaje" })}>×</button>
                </div>
            )}

            <div className={`cuerpo-terminal${conLista ? " con-lista" : ""}`}>
                <main className="principal-terminal">
                    {estado.paso === "consumos" && tarea && estado.operario && estado.modo ? (
                        <ConsumosTramo
                            tarea={tarea}
                            config={config}
                            operario={estado.operario.codigo}
                            modo={estado.modo}
                            onHecho={trasConsumos}
                            onError={error}
                            onCancelar={() => enviar({ tipo: "cerrar_consumos" })}
                        />
                    ) : (
                        <>
                            <div className="lectores">
                                <div className="paso-operario">
                                    {estado.operario ? (
                                        <div className="operario-leido">
                                            <span className="etiqueta-paso">{t("terminal.operario")}</span>
                                            <strong data-operario={estado.operario.codigo}>{estado.operario.codigo} - {estado.operario.nombre}</strong>
                                            <button type="button" className="boton-terminal secundario pequeno" onClick={limpiar}>{t("terminal.cambiar")}</button>
                                        </div>
                                    ) : (
                                        <LectorCodigo
                                            nombre="operario"
                                            etiqueta={t("terminal.operario")}
                                            marcador={t("terminal.leaCodigoOperario")}
                                            inputRef={refOperario}
                                            valor={codigoOperario}
                                            deshabilitado={ocupado}
                                            onChange={setCodigoOperario}
                                            onLeer={leerOperario}
                                            atajo={(_, tecla) => atajoOperario(tecla)}
                                            onLimpiar={limpiar}
                                        />
                                    )}
                                    <label className="mantener">
                                        <input
                                            type="checkbox"
                                            className="casilla-terminal"
                                            checked={estado.mantenerOperario}
                                            onChange={(e) => cambiarMantener(e.target.checked)}
                                        />
                                        {t("terminal.mantenerOperario")}
                                    </label>
                                </div>
                                {estado.operario && (
                                    <LectorCodigo
                                        nombre="tarea"
                                        etiqueta={t("terminal.tarea")}
                                        marcador={tarea ? t("terminal.marcadorTareaLeida", { accion: accion?.tipo === "ninguna" ? "—" : accion?.texto }) : t("terminal.leaCodigoTarea")}
                                        inputRef={refTarea}
                                        valor={codigoTarea}
                                        deshabilitado={ocupado}
                                        onChange={setCodigoTarea}
                                        onLeer={leerTarea}
                                        atajo={atajoTarea}
                                        onLimpiar={limpiar}
                                    />
                                )}
                                <p className="nota-consumos atajos">
                                    {t("terminal.atajos")} <kbd>/</kbd> {t("terminal.atajoLimpiar")} · <kbd>*</kbd> {t("terminal.atajoTA")} · <kbd>.</kbd> {t("terminal.atajoCeros")} · <kbd>Enter</kbd> {t("terminal.atajoEnter")}
                                </p>
                            </div>

                            {tarea && (
                                <article className="tarjeta-tarea" data-tarea={tarea.id}>
                                    <header>
                                        <span className="codigo-tarea">{tarea.id}</span>
                                        <EtiquetaEstado {...etiquetaEstadoTarea(tarea.estado)} />
                                        <span className="descripcion-tarea">
                                            {tarea.descripcion || tarea.codigo}
                                            {textoInicialFinal(tarea) ? ` · ${textoInicialFinal(tarea)}` : ""}
                                            {tarea.terminaEnUnPaso ? ` · ${t("terminal.unPaso")}` : ""}
                                        </span>
                                    </header>
                                    <dl>
                                        <div><dt>{t("terminal.orden")}</dt><dd>{tarea.ordenId}</dd></div>
                                        <div><dt>{t("terminal.lote")}</dt><dd>{tarea.loteId}</dd></div>
                                        <div className="ancho"><dt>{t("terminal.articulo")}</dt><dd>{tarea.articuloId} {tarea.articulo}</dd></div>
                                        <div><dt>{t("terminal.prevista")}</dt><dd>{formatearCantidad(tarea.cantidad)}</dd></div>
                                        <div><dt>{t("terminal.hecha")}</dt><dd>{formatearCantidad(tarea.cantidadHecha)}</dd></div>
                                        <div><dt>{t("terminal.pendiente")}</dt><dd>{formatearCantidad(cantidadPendienteTarea(tarea))}</dd></div>
                                        {tarea.realizadaPor && <div className="ancho"><dt>{t("terminal.realizadaPor")}</dt><dd>{tarea.realizadaPor} {tarea.trabajador}</dd></div>}
                                    </dl>
                                    {accion && accion.tipo !== "ninguna" && (
                                        <button
                                            type="button"
                                            className="boton-terminal principal enorme"
                                            disabled={ocupado}
                                            onClick={() => ejecutar(tarea)}
                                        >
                                            {accion.texto}
                                        </button>
                                    )}
                                </article>
                            )}

                            {tarea && config.usarTramos && tarea.estado !== "PTE" && tarea.estado !== "OFF" && (
                                <TramosTarea
                                    tarea={tarea}
                                    version={version}
                                    onEditar={editarTramo}
                                    onBorrado={(texto) => {
                                        enviar({ tipo: "exito", texto });
                                        recargar();
                                        void recargarTarea();
                                    }}
                                    onError={error}
                                />
                            )}
                        </>
                    )}
                </main>
                {conLista && (
                    <ListaTareasTerminal centroId={centro} version={version} actual={tarea?.id ?? null} onElegir={elegirDeLista} />
                )}
            </div>

            {etiqueta && (
                <ImprimirEtiquetasLote
                    titulo={t("terminal.imprimirEtiqueta")}
                    mensaje={etiqueta.loteId ? t("terminal.etiquetaDelLote", { lote: etiqueta.loteId, tarea: etiqueta.id }) : t("terminal.etiquetaDelLoteDeLaOrden", { tarea: etiqueta.id })}
                    ayudaCantidad={t("terminal.ayudaCantidad")}
                    nombreFichero={nombreEtiquetaTarea(etiqueta.id)}
                    cargar={(opciones) => getEtiquetaTarea(etiqueta.id, opciones)}
                    cerrar={() => setEtiqueta(null)}
                    labelCancelar={t("terminal.no")}
                />
            )}

            {deshaciendo && estado.ultima && (
                <QModalConfirmacion
                    nombre="deshacerTareaTerminal"
                    abierto={true}
                    titulo={t("terminal.deshacerN", { tarea: estado.ultima.id })}
                    mensaje={t("terminal.deshacerUltima", { tarea: `${estado.ultima.id}${estado.ultima.descripcion ? ` - ${estado.ultima.descripcion}` : ""}` })}
                    labelAceptar={t("terminal.deshacer")}
                    onCerrar={() => setDeshaciendo(false)}
                    onAceptar={deshacer}
                />
            )}
        </div>,
        document.body,
    );
};
