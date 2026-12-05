import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useCallback, useEffect } from "react";
import { useTComun } from "../../i18n/index.ts";
import { AsignarTarea } from "../asignar/AsignarTarea.js";
import { BorrarTarea } from "../borrar/BorrarTarea.js";
import { Tarea } from "../diseño.js";
import { accionesPermitidas, tareaVencida, textoFechaTarea } from "../dominio.js";
import { EtiquetaEstadoTarea, EtiquetaPrioridadTarea, FechaTarea } from "../etiquetas/EtiquetasTarea.tsx";
import { ResponsableTarea } from "../etiquetas/ResponsableTarea.tsx";
import { hoyISO } from "../../pendientes/dominio.ts";
import { contextoDetalleTareaInicial, guardarTarea, metaTarea } from "./detalle.js";
import "./DetalleTarea.css";
import { getMaquina } from "./maquina.js";
import { TabGeneral } from "./TabGeneral.js";
import { TabInformacion } from "./TabInformacion.js";

export const DetalleTarea = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {

    const t = useTComun();
    const { ctx, emitir } = useMaquina(
        getMaquina,
        contextoDetalleTareaInicial,
        publicar
    );

    const autoGuardar = useCallback(
        async (tarea: Tarea) => {
            await guardarTarea(ctx, tarea);
            await emitir("tarea_guardada");
        },
        [ctx, emitir]
    );

    const formModelo = useModelo(metaTarea, ctx.tarea, autoGuardar);

    const { estado, tarea } = ctx;

    useEffect(() => {
        emitir("tarea_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.tarea.id) return null;

    const permitidas = accionesPermitidas(tarea);

    const accionesTarea = [
        permitidas.empezar && { texto: t("tarea.acciones.empezar"), onClick: () => emitir("empezar_solicitado") },
        permitidas.completar && { texto: t("tarea.acciones.completar"), onClick: () => emitir("completar_solicitado") },
        permitidas.reabrir && { texto: t("tarea.acciones.reabrir"), onClick: () => emitir("reabrir_solicitado") },
        permitidas.reclamar && { texto: t("tarea.acciones.reclamar"), onClick: () => emitir("reclamar_solicitado") },
        permitidas.asignar && { texto: t("tarea.acciones.asignar"), onClick: () => emitir("asignacion_solicitada") },
        permitidas.cancelar && { texto: t("tarea.acciones.cancelar"), onClick: () => emitir("cancelar_solicitado") },
        {
            texto: t("tarea.acciones.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={(tr: Tarea) => tr.titulo}
            setEntidad={() => {}}
            entidad={tarea}
            cerrarDetalle={() => emitir("tarea_deseleccionada", null, true)}
        >
            <div className="DetalleTarea">
                <p className="estado-tarea">
                    <EtiquetaEstadoTarea estado={tarea.estado} />
                    <EtiquetaPrioridadTarea prioridad={tarea.prioridad} />
                    <span>{t("tarea.responsable")}:</span>
                    <ResponsableTarea tarea={tarea} tamaño="sm" />
                    <FechaTarea texto={textoFechaTarea(tarea)} vencida={tareaVencida(tarea, hoyISO())} />
                </p>
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={accionesTarea} vertical />
                </div>
                <Tabs children={[
                    <Tab label={t("tarea.general")}
                        key="tab-general"
                        children={<TabGeneral form={formModelo} />}
                    />,
                    <Tab label={t("tarea.informacion")}
                        key="tab-info"
                        children={<TabInformacion tarea={tarea} />}
                    />,
                ]} />
            </div>

            {estado === "ASIGNANDO" && (
                <AsignarTarea tarea={tarea} publicar={emitir} />
            )}
            {estado === "BORRANDO" && (
                <BorrarTarea tarea={tarea} publicar={emitir} />
            )}
        </Detalle>
    );
};
