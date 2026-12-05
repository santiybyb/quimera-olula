import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { tEmpresa, useTEmpresa } from "#/empresa/i18n/index.ts";
import { useEffect, useMemo } from "react";
import { useNombresEmpresa } from "../../comun/componentes/empresas_basicas.js";
import { CrearTurno } from "../crear/CrearTurno.js";
import { DetalleTurno } from "../detalle/DetalleTurno.js";
import { Turno } from "../diseño.js";
import { horasSemana } from "../dominio.js";
import "./MaestroConDetalleTurno.css";
import { getMaquina } from "./maquina.js";

const metaTablaTurno: MetaTabla<Turno> = [
    { id: "descripcion", get cabecera() { return tEmpresa("turno.descripcion"); } },
    {
        id: "empresaId",
        get cabecera() { return tEmpresa("turno.empresa"); },
        render: (turno: Turno) => <NombreEmpresaTurno turno={turno} />,
    },
    {
        id: "minutosSemana",
        get cabecera() { return tEmpresa("turno.horasSemana"); },
        render: (turno: Turno) => horasSemana(turno.minutosSemana),
    },
];

export const MaestroConDetalleTurno = () => {

    const t = useTEmpresa();
    const criteriaBase = useMemo(() => criteriaDefecto, []);

    const { id, criteria } = getUrlParams();
    const criteriaInicial = criteria.filtro.length > 0 ? criteria : criteriaBase;

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        turnos: listaActivaEntidadesInicial<Turno>(id, criteriaInicial),
    });

    const { estado, turnos } = ctx;

    useUrlParams(turnos.activo, turnos.criteria);

    useEffect(() => {
        emitir("recarga_de_turnos_solicitada", turnos.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="Turno">
            <MaestroDetalle<Turno>
                Maestro={
                    <>
                        <h2>{t("turno.turnos")}</h2>
                        <Listado<Turno>
                            metaTabla={metaTablaTurno}
                            criteria={turnos.criteria}
                            modoInicial="tarjetas"
                            tarjeta={TarjetaTurno}
                            entidades={turnos.lista}
                            totalEntidades={turnos.total}
                            seleccionada={turnos.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_turno_solicitado")}>
                                        {t("turno.nuevoTurno")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("turno_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetalleTurno id={turnos.activo} publicar={emitir} />}
                seleccionada={turnos.activo}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && (
                <CrearTurno publicar={emitir} />
            )}
        </div>
    );
};

/** Nombre de la empresa del turno, o "Compartido" si no tiene. */
const NombreEmpresaTurno = ({ turno }: { turno: Turno }) => {
    const t = useTEmpresa();
    const nombres = useNombresEmpresa();
    return <>{turno.empresaId ? (nombres[turno.empresaId] ?? "") : t("turno.compartido")}</>;
};

const TarjetaTurno = (turno: Turno) => {
    return (
        <div className="tarjeta-turno" key={turno.id}>
            <div className="tarjeta-turno-descripcion">{turno.descripcion}</div>
            <div className="tarjeta-turno-empresa"><NombreEmpresaTurno turno={turno} /></div>
            <div className="tarjeta-turno-horas">{horasSemana(turno.minutosSemana)} h</div>
        </div>
    );
};
