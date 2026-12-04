import { IndicadorGuardado } from "#/ventas/comun/componentes/IndicadorGuardado.tsx";
import { Cliente } from "#/ventas/comun/componentes/cliente.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CampoFecha } from "../../comun/componentes/CampoFecha.tsx";
import { AccionesCicloVida, cabeAccion, motivoAccion } from "../../comun/ciclo_vida.ts";
import { BorrarSimple } from "../../comun/maestro_simple/BorrarSimple.tsx";
import { getMaquinaDetalleSimple } from "../../comun/maestro_simple/maquina_detalle.ts";
import { OrdenProduccion } from "../diseño.ts";
import { EstadoOrden } from "../EstadoOrden.tsx";
import {
    accionesMotorOrden,
    cambiosOrden,
    COMANDO,
    formatearCantidad,
    metaOrden,
    nombreHojaOrden,
    ordenVacia,
    tituloOrden,
} from "../dominio.ts";
import { deleteOrden, getAccionesOrden, getHojaOrden, getOrden, patchOrden, postLanzarOrden } from "../infraestructura.ts";
import { abrirPdf } from "../../comun/pdf.ts";
import { SacarProcesoOrden } from "../sacar_proceso/SacarProcesoOrden.tsx";
import { TerminarOrden } from "../terminar/TerminarOrden.tsx";
import { LoteOrdenProduccion } from "./LoteOrdenProduccion.tsx";
import { MovimientosOrden } from "./MovimientosOrden.tsx";
import { SelectorPedidoCliente } from "./SelectorPedidoCliente.tsx";
import { TareasOrden } from "./TareasOrden.tsx";
import { useTProduccion } from "#/produccion/i18n/index.ts";

const getMaquina = getMaquinaDetalleSimple(getOrden, ordenVacia);
const contextoInicial = { estado: "INICIAL" as const, entidad: ordenVacia() };


/**
 * Detalle de la orden de producción: cabecera con autoguardado (fuera de PTE solo descripción,
 * observaciones y fecha de entrega), su lote, sus tareas con sus acciones, sus movimientos de
 * stock y observaciones. Lanzar, Terminar orden, Sacar proceso y Borrar se habilitan con las
 * acciones del ciclo de vida de la orden; tras cada una se recarga la orden.
 */
export const DetalleOrden = ({ id, publicar = async () => {} }: { id?: string; publicar?: EmitirEvento }) => {
    const t = useTProduccion();
    const { ctx, emitir } = useMaquina(getMaquina, contextoInicial, publicar);
    const orden = ctx.entidad;
    const [acciones, setAcciones] = useState<AccionesCicloVida | null>(null);
    const [operacion, setOperacion] = useState<"terminar" | "sacar" | null>(null);
    const [lanzando, setLanzando] = useState(false);
    const [imprimiendo, setImprimiendo] = useState(false);
    const { intentar } = useContext(ContextoError);

    useEffect(() => {
        emitir("id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // Las acciones se vuelven a leer cada vez que se recarga la orden.
    useEffect(() => {
        setAcciones(null);
        if (!orden.id) return;
        let vigente = true;
        getAccionesOrden(orden.id)
            .then((a) => vigente && setAcciones(a))
            .catch(() => vigente && setAcciones(null));
        return () => {
            vigente = false;
        };
    }, [orden]);

    const recargar = useCallback(() => emitir("entidad_guardada"), [emitir]);

    const lanzar = useCallback(async () => {
        setLanzando(true);
        try {
            await intentar(() => postLanzarOrden(orden.id));
        } catch {
            // `intentar` ya muestra el error (p. ej. 409: la orden no se puede lanzar y por qué).
        } finally {
            setLanzando(false);
            await recargar();
        }
    }, [intentar, orden.id, recargar]);

    // «Imprimir hoja»: la hoja de orden en PDF (cabecera, lote, tareas con su código de barras
    // y los componentes de cada una), en una pestaña nueva.
    const imprimirHoja = useCallback(async () => {
        setImprimiendo(true);
        try {
            await intentar(() => abrirPdf(() => getHojaOrden(orden.id), nombreHojaOrden(orden.id)));
        } catch {
            // `intentar` ya muestra el error.
        } finally {
            setImprimiendo(false);
        }
    }, [intentar, orden.id]);

    const autoGuardar = useCallback(
        async (cambiada: OrdenProduccion) => {
            const cambios = cambiosOrden(orden, cambiada);
            if (Object.keys(cambios).length === 0) return;
            try {
                await patchOrden(orden.id, cambios);
            } finally {
                // Con error, se vuelve a lo que hay en el servidor.
                await recargar();
            }
        },
        [orden, recargar]
    );

    const meta = useMemo(() => metaOrden(acciones), [acciones]);
    const modelo = useModelo(meta, orden, autoGuardar);
    const { uiProps } = modelo;

    if (!orden.id) return null;

    const pendiente = orden.estado === "PTE";
    const puedeBorrar = cabeAccion(acciones, COMANDO.borrar, pendiente);
    const motor = accionesMotorOrden(orden, acciones);
    const cambiaTodo = cabeAccion(acciones, COMANDO.cambiar, pendiente);

    return (
        <Detalle
            id={id}
            obtenerTitulo={tituloOrden}
            obtenerEstado={(o: OrdenProduccion) => <EstadoOrden orden={o} />}
            setEntidad={() => {}}
            entidad={orden}
            cerrarDetalle={() => emitir("entidad_deseleccionada", null, true)}
        >
            <div className="DetalleOrdenProduccion FormOrdenProduccion">
                <div className="fila-acciones-orden">
                    <IndicadorGuardado modificado={modelo.modificado} error={modelo.errorGuardado} guardados={modelo.guardados} />
                    <div className="maestro-botones">
                        <QBoton variante="borde" deshabilitado={imprimiendo} onClick={imprimirHoja}>
                            {imprimiendo ? t("orden.imprimiendo") : t("orden.imprimirHoja")}
                        </QBoton>
                        <span title={motivoAccion(acciones, COMANDO.lanzar)}>
                            <QBoton deshabilitado={!motor.lanzar || lanzando} onClick={lanzar}>
                                {lanzando ? t("orden.lanzando") : t("orden.lanzar")}
                            </QBoton>
                        </span>
                        <span title={motivoAccion(acciones, COMANDO.terminar)}>
                            <QBoton deshabilitado={!motor.terminar} onClick={() => setOperacion("terminar")}>
                                {t("orden.terminarOrden")}
                            </QBoton>
                        </span>
                        <span title={motivoAccion(acciones, COMANDO.sacarProceso)}>
                            <QBoton advertencia deshabilitado={!motor.sacarProceso} onClick={() => setOperacion("sacar")}>
                                {t("orden.sacarProceso")}
                            </QBoton>
                        </span>
                        <QBoton
                            destructivo
                            deshabilitado={!puedeBorrar}
                            onClick={() => emitir("borrado_solicitado")}
                        >
                            {t("orden.borrar")}
                        </QBoton>
                    </div>
                </div>
                {!puedeBorrar && (
                    <p className="nota-orden">
                        {motivoAccion(acciones, COMANDO.borrar) ?? t("orden.soloBorranPendientes")}
                    </p>
                )}

                <Tabs>
                    <Tab label={t("orden.datos")}>
                        {!cambiaTodo && (
                            <p className="nota-orden">
                                {t("orden.noPendiente")}
                            </p>
                        )}
                        <quimera-formulario>
                            <QInput label={t("orden.codigo")} nombre="id" valor={orden.id} soloLectura />
                            <CampoFecha label={t("orden.fecha")} {...uiProps("fecha")} />
                            <CampoFecha label={t("orden.fechaDeEntrega")} {...uiProps("fechaEntrega")} />
                            <QInput label={t("orden.descripcion")} {...uiProps("descripcion")} />
                            <Cliente
                                {...uiProps("clienteId", "cliente")}
                                nombre="clienteId"
                                valor={modelo.modelo.clienteId ?? ""}
                                descripcion={modelo.modelo.cliente ?? ""}
                                deshabilitado={!cambiaTodo}
                                opcional
                            />
                            <SelectorPedidoCliente
                                {...uiProps("pedidoId")}
                                clienteId={modelo.modelo.clienteId || undefined}
                                soloLectura={!cambiaTodo}
                                onChange={(opcion) => {
                                    if (!opcion) {
                                        uiProps("pedidoId").onChange(null);
                                        return;
                                    }
                                    // El pedido trae su cliente si la orden aún no tiene.
                                    const conCliente = !modelo.modelo.clienteId && opcion.clienteId
                                        ? { clienteId: opcion.clienteId, cliente: opcion.nombreCliente }
                                        : {};
                                    modelo.set({ ...modelo.modelo, pedidoId: opcion.valor, ...conCliente }, "pedidoId");
                                }}
                            />
                            <QInput label={t("orden.totalLotes")} nombre="totalLotes" valor={formatearCantidad(orden.totalLotes)} soloLectura />
                            <QInput label={t("orden.totalUnidades")} nombre="totalUds" valor={formatearCantidad(orden.totalUds)} soloLectura />
                        </quimera-formulario>
                    </Tab>
                    <Tab label={orden.lotes.length > 1 ? t("orden.lotesN", { n: orden.lotes.length }) : t("orden.lote")}>
                        <LoteOrdenProduccion orden={orden} acciones={acciones} recargar={recargar} />
                    </Tab>
                    <Tab label={orden.tareas.length ? t("orden.tareasN", { n: orden.tareas.length }) : t("orden.tareas")}>
                        <TareasOrden orden={orden} recargar={recargar} />
                    </Tab>
                    <Tab label={t("orden.movimientos")}>
                        <MovimientosOrden orden={orden} />
                    </Tab>
                    <Tab label={t("orden.observaciones")}>
                        <quimera-formulario>
                            <QTextArea label={t("orden.observaciones")} rows={6} {...uiProps("observaciones")} />
                        </quimera-formulario>
                    </Tab>
                </Tabs>
            </div>

            {operacion === "terminar" && (
                <TerminarOrden orden={orden} cerrar={() => setOperacion(null)} recargar={recargar} />
            )}
            {operacion === "sacar" && (
                <SacarProcesoOrden orden={orden} cerrar={() => setOperacion(null)} recargar={recargar} />
            )}

            {ctx.estado === "BORRANDO" && (
                <BorrarSimple
                    publicar={emitir}
                    titulo={t("orden.borrarOrden")}
                    mensaje={orden.lanzada
                        ? t("orden.seguroBorrarLanzada", { orden: orden.id })
                        : t("orden.seguroBorrar", { orden: orden.id })}
                    borrar={() => deleteOrden(orden.id)}
                />
            )}
        </Detalle>
    );
};
