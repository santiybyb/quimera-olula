import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { CrearCaja } from "#/almacen/caja/crear/CrearCaja.tsx";
import { iniciarAudioLectura } from "#/almacen/comun/audio.ts";
import { Almacen } from "#/almacen/comun/componentes/Almacen.tsx";
import { Caja } from "#/almacen/comun/componentes/Caja.tsx";
import { Ubicacion } from "#/almacen/comun/componentes/Ubicacion.tsx";
import { urlFicha, urlMapa } from "#/almacen/comun/fichas.ts";
import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput, QuimeraAcciones } from "@olula/componentes/index.js";
import { accionesDeOrden } from "./acciones_orden.ts";
import { AdquirirOrdenDetalle } from "../adquirir/AdquirirOrdenDetalle.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { plugin } from "@olula/lib/dominio.js";
import { imprimir_blob } from "@olula/lib/impresion.ts";
import { listaEntidadesInicial } from "@olula/lib/ListaEntidades.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { usePreferencia } from "@olula/lib/usePreferencia.ts";
import { desbloquearTTS, useSintesisVoz } from "@olula/lib/voz/useSintesisVoz.ts";
import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { TipoOrden } from "../../../comun/componentes/TipoOrden.tsx";
import { useTAlmacen } from "../../../i18n/index.ts";
import { LineaOrdenAlmacen, OrdenAlmacen } from "../../diseño.ts";
import {
    etiquetaEstadoOrden,
    hayAgenciasEnvio,
    impresionEtiquetasActiva,
    metaOrden,
    ordenVacia,
    pedidoUnicoDeOrden,
    ordenNoEsMia,
    urlAlbaranDeOrden,
} from "../../dominio.ts";
import {
    crearCajasOrden,
    getEtiquetaEnvio,
    getReportEtiquetasOrden,
    postAnularEnvio,
    postConfirmarEnvio,
} from "../../infraestructura.ts";
import { definicionDeLinea, tieneFaseDrop } from "../../pasos/catalogo.ts";
import { AlbaranarOrden } from "../albaranar/AlbaranarOrden.tsx";
import { BorrarOrden } from "../borrar/BorrarOrden.tsx";
import { SeguimientoEnvioAlbaran } from "../seguimiento_envio/SeguimientoEnvio.tsx";
import { ColocacionOrden } from "../colocar/ColocacionOrden.tsx";
import { GenerarEnvioOrden } from "../generar_envio/GenerarEnvioOrden.tsx";
import { ImprimirEtiquetasOrden } from "../imprimir_etiquetas/ImprimirEtiquetasOrden.tsx";
import { RecorridoOrden } from "../recorrido/RecorridoOrden.tsx";
import { TerminarOrden } from "../terminar/TerminarOrden.tsx";
import { calcularAccionPrincipal } from "./accion_principal.ts";
import { guardarOrden } from "./detalle.ts";
import "./DetalleOrden.css";
import { LecturaOrden } from "./lectura/LecturaLineaOrden.tsx";
import { LecturasCajaOrden } from "./lecturas_caja/LecturasCajaOrden.tsx";
import { LecturaCajaOrden } from "./leer_caja/LecturaCajaOrden.tsx";
import { LeerPasosOrden } from "./leer_pasos/LeerPasosOrden.tsx";
import { LecturaUbicacionOrden } from "./leer_ubicacion/LecturaUbicacionOrden.tsx";
import { LineasOrden } from "./lineas/LineasOrden.tsx";
import { ContextoOrdenAlmacen, getMaquina } from "./maquina.ts";

const titulo = (orden: OrdenAlmacen) => `${orden.descripcion}`

export const DetalleOrden = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTAlmacen();
    const params = useParams();
    const ordenId = id ?? params.id;

    const contextoInicial: ContextoOrdenAlmacen = {
        estado: "INICIAL",
        orden: ordenVacia(),
        lineas: listaEntidadesInicial<LineaOrdenAlmacen>(),
    };

    const { ctx, emitir } = useMaquina(getMaquina, contextoInicial, publicar);
    const { intentar } = useContext(ContextoError);
    const [modoVoz, setModoVoz] = usePreferencia("sga.modo-voz", false);
    const tts = useSintesisVoz();
    const navegar = useNavigate();
    const imprimirEtiquetas = useCallback(async () => {
        await intentar(async () => {
            const blob = await getReportEtiquetasOrden(ctx.orden.id);
            imprimir_blob(blob);
        });
    }, [ctx.orden.id, intentar]);

    // Albarán cuyo seguimiento se está viendo (se pregunta a la agencia al abrirlo).
    const [seguimientoDe, setSeguimientoDe] = useState<{ id: string; codigo: string } | null>(null);
    // Albarán cuyo envío se va a anular (se pide confirmación antes).
    const [anulacionDe, setAnulacionDe] = useState<{ id: string; codigo: string } | null>(null);
    // Mientras se llama a la agencia, para no pedir lo mismo dos veces.
    const [llamandoAgencia, setLlamandoAgencia] = useState(false);

    const accionEnvio = useCallback(async (accion: () => Promise<void>) => {
        setLlamandoAgencia(true);
        try {
            await intentar(async () => {
                await accion();
                await emitir("orden_id_cambiada", ctx.orden.id, true);
            });
        } finally {
            setLlamandoAgencia(false);
        }
    }, [ctx.orden.id, emitir, intentar]);

    const confirmarEnvio = useCallback(
        (albaranId: string) => accionEnvio(() => postConfirmarEnvio(albaranId)),
        [accionEnvio]);

    const anularEnvio = useCallback(async () => {
        if (!anulacionDe) return;
        const albaranId = anulacionDe.id;
        setAnulacionDe(null);
        await accionEnvio(() => postAnularEnvio(albaranId));
    }, [accionEnvio, anulacionDe]);

    const reimprimirEtiquetaEnvio = useCallback(async (albaranId: string) => {
        await intentar(async () => {
            imprimir_blob(await getEtiquetaEnvio(albaranId));
        });
    }, [intentar]);

    // Crea las cajas que esperan las líneas y saca enseguida sus etiquetas (a la impresora de
    // etiquetas si hay, si no en PDF): se pegan antes de leerlas.
    const generarCajas = useCallback(async () => {
        await intentar(async () => {
            await crearCajasOrden(ctx.orden.id);
            await emitir("orden_id_cambiada", ctx.orden.id, true);
            if (impresionEtiquetasActiva()) {
                await emitir("impresion_etiquetas_solicitada");
            } else {
                imprimir_blob(await getReportEtiquetasOrden(ctx.orden.id));
            }
        });
    }, [ctx.orden.id, emitir, intentar]);

    const autoGuardar = useCallback(
        async (orden: OrdenAlmacen) => {
            await guardarOrden(ctx, orden);
            await emitir("orden_guardada");
        },
        [ctx, emitir]
    );

    const orden = useModelo(metaOrden, ctx.orden, autoGuardar);
    const { modelo } = orden;

    const sgaActivo = plugin("sga") === "activo";
    const ocultarTemporalDemos = false;
    // Cajas y ubicaciones de cabecera y lecturas de caja: de momento no se usan.
    const usarCajasCabecera = false;
    const mostrarOrigen = ["SALIDA", "TRASPASO"].includes(modelo.tipo);
    const mostrarDestino = ["ENTRADA", "TRASPASO"].includes(modelo.tipo);

    useEffect(() => {
        if (ordenId) {
            emitir("orden_id_cambiada", ordenId, true);
        }
    }, [ordenId]); // eslint-disable-line react-hooks/exhaustive-deps

    // Solo lee el responsable: primero hay que adquirir la orden (botón sobre las líneas).
    const noEsMia = ordenNoEsMia(modelo);
    const accionPrincipal = sgaActivo && ctx.estado === "ABIERTA" && !noEsMia
        ? calcularAccionPrincipal(modelo, {
              emitirPickSolicitado: () => emitir("lectura_pick_solicitada"),
              emitirDropSolicitado: () => { iniciarAudioLectura(); emitir("lectura_drop_solicitada"); },
              emitirColocacionSolicitada: () => emitir("colocacion_solicitada"),
              emitirAlbaranadoSolicitado: () => emitir("albaranado_solicitado"),
              emitirDevolucionSobrante: (linea) => emitir("devolucion_sobrante_solicitada", linea),
              crearCajas: sgaActivo ? generarCajas : undefined,
          })
        : null;

    if (!ctx.orden.id) return null;

    const pedidoUnico = modelo.tipo === "SALIDA" ? pedidoUnicoDeOrden(modelo) : null;
    const accionesOrden = accionesDeOrden(modelo, {
        sga: sgaActivo,
        agencias: hayAgenciasEnvio(),
        impresora: impresionEtiquetasActiva(),
        modoVoz,
        emitir,
        imprimirEtiquetas,
        crearCajas: generarCajas,
        cambiarVoz: () => {
            if (!modoVoz) desbloquearTTS();
            setModoVoz(!modoVoz);
        },
        irAlMapa: () => navegar(urlMapa({ almacenId: modelo.almacenId, ordenId: modelo.id })),
    });

    return (
        <Detalle
            id={ordenId}
            obtenerTitulo={titulo}
            obtenerEstado={(o: OrdenAlmacen) => <EtiquetaEstado {...etiquetaEstadoOrden(o)} />}
            setEntidad={() => {}}
            entidad={ctx.orden}
            cerrarDetalle={() => publicar("cancelar_seleccion")}
        >
            <div className="maestro-botones">
                <QuimeraAcciones
                    acciones={accionesOrden}
                    vertical
                    pantalla="almacen.orden"
                    grupo="detalle"
                    contexto={ctx.orden}
                />
            </div>
            {accionPrincipal && (
                <div className="accion-principal">
                    <QBoton tamaño="xl" onClick={accionPrincipal.onClick}>
                        {accionPrincipal.label}
                    </QBoton>
                    <p className="accion-principal__instruccion">{accionPrincipal.instruccion}</p>
                </div>
            )}
            <div className="DetalleOrden">
                <quimera-formulario>
                    {/* En móvil se ocultan: la orden ya se identifica por su código y estado. */}
                    <div className="DetalleOrden__datos">
                        <QInput label={t("orden.descripcion")} {...orden.uiProps("descripcion")}/>
                        <TipoOrden {...orden.uiProps("tipo")} soloLectura />
                        <Almacen {...orden.uiProps("almacenId")} soloLectura />
                        <QInput label={t("orden.fecha")} {...orden.uiProps("fecha")} soloLectura />
                    </div>
                    {pedidoUnico && (
                        <div className="DetalleOrden__albaranes">
                            <span>{t("orden.pedido")}</span>
                            <ValorConEnlace href={urlFicha.pedidoVenta(pedidoUnico.id)} etiqueta={`Abrir pedido ${pedidoUnico.codigo}`}>
                                {pedidoUnico.codigo}
                            </ValorConEnlace>
                            {pedidoUnico.cliente && <span>{pedidoUnico.cliente}</span>}
                        </div>
                    )}
                    {modelo.albaranes.length > 0 && (
                        <div className="DetalleOrden__albaranes">
                            <span>{modelo.albaranes.length === 1 ? t("orden.albaran") : t("orden.albaranes")}</span>
                            {modelo.albaranes.map(({
                                id, codigo, agenciaEnvio, numeroTracking, estadoEnvio, recogida,
                                permiteConfirmarEnvio, permiteAnularEnvio, urlSeguimiento,
                            }) => (
                                <span key={id} className="DetalleOrden__albaran">
                                    <ValorConEnlace href={urlAlbaranDeOrden(modelo, id)} etiqueta={`Abrir albarán ${codigo}`}>
                                        {codigo}
                                    </ValorConEnlace>
                                    {numeroTracking && (
                                        <>
                                            <span>
                                                {agenciaEnvio}{" "}
                                                {urlSeguimiento
                                                    ? (
                                                        <a href={urlSeguimiento} target="_blank" rel="noreferrer"
                                                            title="Seguimiento en la web de la agencia">
                                                            {numeroTracking}
                                                        </a>
                                                    )
                                                    : numeroTracking}
                                            </span>
                                            {estadoEnvio && (
                                                <span className="DetalleOrden__estado-envio">{estadoEnvio}</span>
                                            )}
                                            {recogida && (
                                                <span className="DetalleOrden__estado-envio">
                                                    Recogida {recogida.numero}
                                                    {recogida.estado ? ` (${recogida.estado})` : ""}
                                                </span>
                                            )}
                                            <span className="DetalleOrden__acciones-envio">
                                                <QBoton
                                                    variante="borde"
                                                    tamaño="pequeño"
                                                    onClick={() => reimprimirEtiquetaEnvio(id)}
                                                >
                                                    Imprimir etiqueta de envío
                                                </QBoton>
                                                <QBoton
                                                    variante="borde"
                                                    tamaño="pequeño"
                                                    onClick={() => setSeguimientoDe({ id, codigo })}
                                                >
                                                    Seguimiento
                                                </QBoton>
                                                {permiteConfirmarEnvio && (
                                                    <QBoton
                                                        tamaño="pequeño"
                                                        deshabilitado={llamandoAgencia}
                                                        onClick={() => confirmarEnvio(id)}
                                                    >
                                                        Confirmar envío
                                                    </QBoton>
                                                )}
                                                {permiteAnularEnvio && (
                                                    <QBoton
                                                        variante="borde"
                                                        tamaño="pequeño"
                                                        deshabilitado={llamandoAgencia}
                                                        onClick={() => setAnulacionDe({ id, codigo })}
                                                    >
                                                        Anular envío
                                                    </QBoton>
                                                )}
                                            </span>
                                        </>
                                    )}
                                </span>
                            ))}
                        </div>
                    )}
                    {usarCajasCabecera && sgaActivo && mostrarOrigen && (
                        <Caja
                            {...orden.uiProps("idCajaOrigen")}
                            label={t("orden.cajaOrigen2")}
                            nombre="idCajaOrigen"
                        />
                    )}
                    {usarCajasCabecera && sgaActivo && mostrarOrigen && (
                        <Ubicacion
                            {...orden.uiProps("idUbicacionOrigen")}
                            label={t("orden.ubicacionOrigen2")}
                            nombre="idUbicacionOrigen"
                        />
                    )}
                    {usarCajasCabecera && sgaActivo && mostrarDestino && (
                        <Caja
                            {...orden.uiProps("idCajaDestino")}
                            label={t("orden.cajaDestino2")}
                            nombre="idCajaDestino"
                        />
                    )}
                    {usarCajasCabecera && sgaActivo && mostrarDestino && (
                        <QBoton variante="borde" texto={t("orden.nuevaCaja")} onClick={() => emitir("creacion_de_caja_solicitada")} />
                    )}
                    {usarCajasCabecera && sgaActivo && mostrarDestino && (
                        <Ubicacion
                            {...orden.uiProps("idUbicacionDestino", "ubicacionDestino")}
                            label={t("orden.ubicacionDestino2")}
                            nombre="idUbicacionDestino"
                        />
                    )}
                </quimera-formulario>
            </div>
            <div className="maestro-botones DetalleOrden__botones-lectura">
                {ocultarTemporalDemos && (
                <QBoton variante="borde" onClick={() => emitir("lectura_solicitada")}>{t("orden.lectura")}</
                QBoton>
                )}
                {ocultarTemporalDemos && sgaActivo && ["TRASPASO", "SALIDA"].includes(modelo.tipo) && (
                    <QBoton variante="borde" onClick={() => emitir("lectura_caja_solicitada")}>{t("orden.lecturaCaja")}</QBoton>
                )}
                {ocultarTemporalDemos && sgaActivo && ["TRASPASO", "SALIDA"].includes(modelo.tipo) && (
                    <QBoton variante="borde" onClick={() => emitir("lectura_ubicacion_solicitada")}>{t("orden.lecturaBandeja")}</QBoton>
                )}
                {sgaActivo && modelo.lineas.some((l) => !!definicionDeLinea(l, modelo, "PICK")) && (
                    <QBoton variante="borde" deshabilitado={noEsMia} onClick={() => emitir("lectura_pick_solicitada")}>{t("orden.leerPick")}</QBoton>
                )}
                {sgaActivo && modelo.lineas.some((l) => tieneFaseDrop(l, modelo)) && (
                    <QBoton variante="borde" deshabilitado={noEsMia} onClick={() => { iniciarAudioLectura(); emitir("lectura_drop_solicitada"); }}>{t("orden.leerDrop")}</QBoton>
                )}
                {sgaActivo && (
                    <QBoton variante="borde" onClick={() => {
                        const nuevoValor = !modoVoz;
                        if (nuevoValor) desbloquearTTS();
                        setModoVoz(nuevoValor);
                    }}>
                        {modoVoz ? t("orden.vozOn") : t("orden.vozOff")}
                    </QBoton>
                )}
                {sgaActivo && modoVoz && !tts.vocesDisponibles && (
                    <p className="q-texto-error">{t("orden.noHayVocesTtsInstaladasInstala")}</p>
                )}
            </div>
            {usarCajasCabecera && sgaActivo && <LecturasCajaOrden orden={ctx.orden} />}
            <h3 className="DetalleOrden__titulo-lineas">{t("orden.lineas")}</h3>
            {sgaActivo && (
                <AdquirirOrdenDetalle
                    orden={ctx.orden}
                    onAdquirida={() => emitir("orden_id_cambiada", ctx.orden.id, true)}
                />
            )}
            <LineasOrden
                orden={ctx.orden}
                lineas={ctx.lineas}
                estado={ctx.estado}
                publicar={emitir}
                modoVoz={modoVoz}
            />

            {anulacionDe && (
                <QModalConfirmacion
                    nombre="confirmarAnularEnvio"
                    abierto={true}
                    titulo="Anular envío"
                    mensaje={`Se pedirá a la agencia que anule el envío del albarán ${anulacionDe.codigo}`
                        + " y el albarán quedará sin envío ni etiquetas."}
                    onCerrar={() => setAnulacionDe(null)}
                    onAceptar={anularEnvio}
                    labelAceptar="Anular envío"
                    destructivo
                />
            )}

            {seguimientoDe && (
                <SeguimientoEnvioAlbaran
                    albaranId={seguimientoDe.id}
                    codigo={seguimientoDe.codigo}
                    onCerrar={() => setSeguimientoDe(null)}
                />
            )}

            {ctx.estado === "BORRANDO" && (
                <BorrarOrden
                    publicar={emitir}
                    orden={ctx.orden}
                />
            )}
            {ctx.estado === "TERMINANDO" && (
                <TerminarOrden
                    publicar={emitir}
                    orden={ctx.orden}
                />
            )}
            {ctx.estado === "LEYENDO_LINEA" && (
                <LecturaOrden publicar={emitir} orden={modelo} tipo={modelo.tipo} modoVoz={modoVoz} />
            )}
            {ctx.estado === "LEYENDO_CAJA" && (
                <LecturaCajaOrden publicar={emitir} orden={modelo} tipo={modelo.tipo} modoVoz={modoVoz} />
            )}
            {ctx.estado === "LEYENDO_UBICACION" && (
                <LecturaUbicacionOrden publicar={emitir} orden={modelo} tipo={modelo.tipo} modoVoz={modoVoz} />
            )}
            {ctx.estado === "CREANDO_CAJA" && (
                <CrearCaja publicar={emitir} idUbicacion={modelo.idUbicacionDestino} />
            )}
            {ctx.estado === "LEYENDO_PICK" && (
                <LeerPasosOrden publicar={emitir} orden={ctx.orden} fase="PICK" modoVoz={modoVoz} />
            )}
            {ctx.estado === "LEYENDO_DROP" && (
                <LeerPasosOrden publicar={emitir} orden={ctx.orden} fase="DROP" modoVoz={modoVoz} />
            )}
            {ctx.estado === "COLOCANDO" && (
                <ColocacionOrden publicar={emitir} orden={ctx.orden} />
            )}
            {ctx.estado === "ALBARANANDO" && (
                <AlbaranarOrden publicar={emitir} orden={ctx.orden} />
            )}
            {ctx.estado === "VIENDO_RECORRIDO" && (
                <RecorridoOrden publicar={emitir} orden={ctx.orden} />
            )}
            {ctx.estado === "GENERANDO_ENVIO" && (
                <GenerarEnvioOrden publicar={emitir} orden={ctx.orden} />
            )}
            {ctx.estado === "IMPRIMIENDO_ETIQUETAS" && (
                <ImprimirEtiquetasOrden publicar={emitir} orden={ctx.orden} />
            )}
        </Detalle>
    );
};
