import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback, useEffect } from "react";
import { BorrarTurno } from "../borrar/BorrarTurno.js";
import { CopiarTurno } from "../copiar/CopiarTurno.js";
import { Turno } from "../diseño.js";
import {
    contextoDetalleTurnoInicial,
    guardarTurno,
    metaTurno,
} from "./detalle.js";
import "./DetalleTurno.css";
import { getMaquina } from "./maquina.js";
import { TabFranjas } from "./TabFranjas.js";
import { TabGeneral } from "./TabGeneral.js";

export const DetalleTurno = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {

    const t = useTEmpresa();
    const { ctx, emitir } = useMaquina(
        getMaquina,
        contextoDetalleTurnoInicial,
        publicar,
    );

    const autoGuardar = useCallback(
        async (turno: Turno) => {
            await guardarTurno(ctx, turno);
            await emitir("turno_guardado");
        },
        [ctx, emitir],
    );

    const formModelo = useModelo(metaTurno, ctx.turno, autoGuardar);

    const { estado, turno } = ctx;

    useEffect(() => {
        emitir("turno_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.turno.id) return null;

    const accionesTurno = [
        {
            texto: t("turno.copiar"),
            onClick: () => emitir("copia_solicitada"),
        },
        {
            texto: t("turno.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={(tu: Turno) => tu.descripcion}
            setEntidad={() => {}}
            entidad={ctx.turno}
            cerrarDetalle={() => emitir("turno_deseleccionado", null, true)}
        >
            <div className="DetalleTurno">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={accionesTurno} vertical />
                </div>
                <Tabs children={[
                    <Tab label={t("turno.general")}
                        key="tab-general"
                        children={<TabGeneral form={formModelo} />}
                    />,
                    <Tab label={t("turno.franjas")}
                        key="tab-franjas"
                        children={<TabFranjas turno={turno} publicar={emitir} />}
                    />,
                ]}/>
            </div>

            {estado === "BORRANDO" && (
                <BorrarTurno turno={turno} publicar={emitir} />
            )}
            {estado === "COPIANDO" && (
                <CopiarTurno turno={turno} publicar={emitir} />
            )}
        </Detalle>
    );
};
