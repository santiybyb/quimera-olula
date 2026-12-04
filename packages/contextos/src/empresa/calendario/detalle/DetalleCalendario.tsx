import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useCallback, useEffect, useMemo } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { BorrarCalendario } from "../borrar/BorrarCalendario.js";
import { CabeceraCalendario, CalendarioConDias } from "../diseño.js";
import { cabeceraDe, metaCabeceraCalendario } from "../dominio.js";
import { contextoDetalleCalendarioInicial, guardarCalendario } from "./detalle.js";
import "./DetalleCalendario.css";
import { DiasCalendario } from "./dias/DiasCalendario.js";
import { getMaquina } from "./maquina.js";
import { TabGeneral } from "./TabGeneral.js";

export const DetalleCalendario = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {

    const t = useTEmpresa();
    const { ctx, emitir } = useMaquina(
        getMaquina,
        contextoDetalleCalendarioInicial,
        publicar,
    );

    const autoGuardar = useCallback(
        async (cabecera: CabeceraCalendario) => {
            await guardarCalendario(ctx, cabecera);
            await emitir("calendario_guardado");
        },
        [ctx, emitir],
    );

    // La cabecera editable se deriva del calendario: identidad estable mientras no se recargue.
    const cabecera = useMemo(() => cabeceraDe(ctx.calendario), [ctx.calendario]);
    const formModelo = useModelo(metaCabeceraCalendario, cabecera, autoGuardar);

    const { estado, calendario } = ctx;

    useEffect(() => {
        emitir("calendario_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ctx.calendario.id) return null;

    const titulo = (c: CalendarioConDias) => c.descripcion;

    const accionesCalendario = [
        {
            texto: t("calendario.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={titulo}
            setEntidad={() => {}}
            entidad={calendario}
            cerrarDetalle={() => emitir("calendario_deseleccionado", null, true)}
        >
            <div className="DetalleCalendario">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={accionesCalendario} vertical />
                </div>
                <Tabs children={[
                    <Tab label={t("calendario.dias")}
                        key="tab-dias"
                        children={
                            <DiasCalendario
                                calendario={calendario}
                                dias={ctx.dias}
                                anio={ctx.anio}
                                turnos={ctx.turnos}
                                altaDia={ctx.altaDia}
                                estado={estado}
                                publicar={emitir}
                            />
                        }
                    />,
                    <Tab label={t("calendario.general")}
                        key="tab-general"
                        children={
                            <TabGeneral
                                form={formModelo}
                                calendario={calendario}
                                publicar={emitir}
                            />
                        }
                    />,
                ]} />
            </div>

            {estado === "BORRANDO" && (
                <BorrarCalendario calendario={calendario} publicar={emitir} />
            )}
        </Detalle>
    );
};
