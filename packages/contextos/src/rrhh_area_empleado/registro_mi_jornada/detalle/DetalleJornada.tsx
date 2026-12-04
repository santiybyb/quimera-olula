import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento, Entidad } from "@olula/lib/diseño.js";
import { formatearFechaDate, formatearHoraDate } from "@olula/lib/dominio.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useEffect } from "react";
import { AnularJornada } from "../anular/AnularJornada.tsx";
import { patchJornada, patchPausarJornada, patchReactivarJornada } from "../infraestructura.ts";
import { PausarJornada } from "../pausar/PausarJornada.tsx";
import { PausasJornada } from "../pausas/PausasJornada.tsx";
import { ReactivarJornada } from "../reactivar/ReactivarJornada.tsx";
import { BotoneraJornadaBorrador } from "./BotoneraJornadaBorrador.tsx";
import { Cronometro } from "./Cronometro.tsx";
import "./DetalleJornada.css";
import { ContextoDetalleJornada, jornadaVacia, metaJornada } from "./diseño.ts";
import { getMaquina } from "./maquina.ts";
import { textoEstadoJornada } from "#/rrhh_comun/dominio.ts";
import { useTRrhh } from "#/rrhh_comun/i18n/index.ts";

const ESTADOS_PAUSAS = ["BORRADOR", "CREANDO_PAUSA", "EDITANDO_PAUSA", "BORRANDO_PAUSA"];

export const DetalleJornada = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTRrhh();
    const contextoInicial: ContextoDetalleJornada = {
        estado: "INICIAL",
        jornada: jornadaVacia,
        pausaActiva: null,
    };

    const { ctx, emitir } = useMaquina(getMaquina, contextoInicial, publicar);

    const autoGuardar = useCallback(
        async (jornada: ContextoDetalleJornada['jornada']) => {
            await patchJornada(ctx.jornada.id, {
                horaEntrada: jornada.horaEntrada,
                horaSalida: jornada.horaSalida,
                observaciones: jornada.observaciones,
                pausas: ctx.jornada.pausas,
            });
            await emitir("jornada_guardada");
        },
        [ctx, emitir]
    );

    const horaActual = () => formatearHoraDate(new Date());

    const onPausa = useCallback(async () => {
        await patchPausarJornada(ctx.jornada.id, { horaInicio: horaActual(), causa: "" });
        await emitir("jornada_guardada");
    }, [ctx.jornada.id, emitir]);

    const onStop = useCallback(async () => {
        await patchJornada(ctx.jornada.id, {
            horaEntrada: ctx.jornada.horaEntrada,
            horaSalida: horaActual(),
            observaciones: ctx.jornada.observaciones,
            pausas: ctx.jornada.pausas,
        });
        await emitir("jornada_guardada");
    }, [ctx, emitir]);

    const onPlay = useCallback(async () => {
        await patchReactivarJornada(ctx.jornada.id, { horaFin: horaActual() });
        await emitir("jornada_guardada");
    }, [ctx.jornada.id, emitir]);
    
    const { uiProps } = useModelo(metaJornada, ctx.jornada, autoGuardar);

    useEffect(() => {
        emitir("id_jornada_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.jornada.id) return null;

    const { estado, jornada } = ctx;

    const titulo = (j: Entidad) =>
        t("jornada.tituloJornada", { fecha: formatearFechaDate(j.fecha as Date), estado: textoEstadoJornada(j.estado as string) });

    return (
        <Detalle
            id={id}
            obtenerTitulo={titulo}
            setEntidad={() => {}}
            entidad={jornada}
            cerrarDetalle={() => emitir("jornada_deseleccionada", null, true)}
            >
            <div className="DetalleJornada">

                {(estado === "BORRADOR" || estado === "APROBADA") && (
                    <QuimeraAcciones
                        vertical
                        acciones={[
                            {
                                texto: t("jornada.anadirPausa"),
                                onClick: () => emitir("crear_pausa_solicitado"),
                                deshabilitado: !(estado === "BORRADOR" && jornada.estadoBorrador === "ACTIVA"),
                            },
                            {
                                texto: t("jornada.anular"),
                                advertencia: true,
                                onClick: () => emitir("anular_solicitado"),
                            },
                        ]}
                    />
                )}

                <Cronometro jornada={jornada} />

                {estado === "BORRADOR" && (
                    <BotoneraJornadaBorrador
                        estadoBorrador={jornada.estadoBorrador}
                        onPausa={onPausa}
                        onStop={onStop}
                        onPlay={onPlay}
                    />
                )}

                <quimera-formulario>
                    <QInput
                        label={t("jornada.horaDeEntrada")}
                        {...uiProps("horaEntrada")}
                    />
                    <QInput
                        label={t("jornada.horaDeSalida")}
                        {...uiProps("horaSalida")}
                    />
                    <QInput
                        label={t("jornada.observaciones")}
                        {...uiProps("observaciones")}
                    />
                </quimera-formulario>


                {ESTADOS_PAUSAS.includes(estado) && (
                    <PausasJornada
                        jornada={jornada}
                        estadoDetalle={estado}
                        pausaActiva={ctx.pausaActiva}
                        publicar={emitir}
                    />
                )}

                {estado === "ANULANDO" && (
                    <AnularJornada publicar={emitir} jornada={jornada} />
                )}
                {estado === "PAUSANDO" && (
                    <PausarJornada publicar={emitir} jornada={jornada} />
                )}
                {estado === "REACTIVANDO" && (
                    <ReactivarJornada publicar={emitir} jornada={jornada} />
                )}
            </div>
        </Detalle>
    );
};
