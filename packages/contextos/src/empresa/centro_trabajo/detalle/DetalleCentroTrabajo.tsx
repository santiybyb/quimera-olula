import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useEffect } from "react";
import { BorrarCentroTrabajo } from "../borrar/BorrarCentroTrabajo.js";
import { CentroTrabajo } from "../diseño.js";
import {
    contextoDetalleCentroTrabajoInicial,
    guardarCentroTrabajo,
    metaCentroTrabajo,
} from "./detalle.js";
import "./DetalleCentroTrabajo.css";
import { getMaquina } from "./maquina.js";
import { TabGeneral } from "./TabGeneral.js";

export const DetalleCentroTrabajo = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {

    const t = useTEmpresa();
    const { ctx, emitir } = useMaquina(
        getMaquina,
        contextoDetalleCentroTrabajoInicial,
        publicar,
    );

    const autoGuardar = useCallback(
        async (centro: CentroTrabajo) => {
            await guardarCentroTrabajo(ctx, centro);
            await emitir("centro_trabajo_guardado");
        },
        [ctx, emitir],
    );

    const formModelo = useModelo(metaCentroTrabajo, ctx.centroTrabajo, autoGuardar);

    const { estado, centroTrabajo } = ctx;

    useEffect(() => {
        emitir("centro_trabajo_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.centroTrabajo.id) return null;

    const accionesCentro = [
        {
            texto: t("centroTrabajo.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={(c: CentroTrabajo) => c.descripcion}
            setEntidad={() => {}}
            entidad={ctx.centroTrabajo}
            cerrarDetalle={() => emitir("centro_trabajo_deseleccionado", null, true)}
        >
            <div className="DetalleCentroTrabajo">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={accionesCentro} vertical />
                </div>
                <Tabs children={[
                    <Tab label={t("empresa.general")}
                        key="tab-general"
                        children={
                            <TabGeneral
                                form={formModelo}
                                efectivoId={centroTrabajo.calendarioEfectivoId}
                                publicar={emitir}
                            />
                        }
                    />,
                ]}/>
            </div>

            {estado === "BORRANDO" && (
                <BorrarCentroTrabajo centroTrabajo={centroTrabajo} publicar={emitir} />
            )}
        </Detalle>
    );
};
