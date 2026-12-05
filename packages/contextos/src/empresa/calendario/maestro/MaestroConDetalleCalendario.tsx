import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { useEffect, useMemo } from "react";
import { tEmpresa, useTEmpresa } from "#/empresa/i18n/index.ts";
import { useNombresEmpresa } from "../../comun/componentes/empresas_basicas.js";
import { CrearCalendario } from "../crear/CrearCalendario.js";
import { DetalleCalendario } from "../detalle/DetalleCalendario.js";
import { ItemCalendario } from "../diseño.js";
import "./MaestroConDetalleCalendario.css";
import { getMaquina } from "./maquina.js";

const metaTablaCalendario: MetaTabla<ItemCalendario> = [
    { id: "descripcion", get cabecera() { return tEmpresa("calendario.descripcion"); } },
    {
        id: "ambito",
        get cabecera() { return tEmpresa("calendario.ambito"); },
        render: (c: ItemCalendario) => tEmpresa(`calendario.ambitos.${c.ambito}`),
    },
    {
        id: "padreDescripcion",
        get cabecera() { return tEmpresa("calendario.padre"); },
        render: (c: ItemCalendario) => c.padreDescripcion,
    },
    {
        id: "empresaId",
        get cabecera() { return tEmpresa("calendario.empresa"); },
        render: (c: ItemCalendario) => <NombreEmpresaCalendario calendario={c} />,
    },
];

export const MaestroConDetalleCalendario = () => {

    const t = useTEmpresa();
    const criteriaBase = useMemo(() => criteriaDefecto, []);

    const { id, criteria } = getUrlParams();
    const criteriaInicial = criteria.filtro.length > 0 ? criteria : criteriaBase;

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        calendarios: listaActivaEntidadesInicial<ItemCalendario>(id, criteriaInicial),
    });

    const { estado, calendarios } = ctx;

    useUrlParams(calendarios.activo, calendarios.criteria);

    useEffect(() => {
        emitir("recarga_de_calendarios_solicitada", calendarios.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="Calendario">
            <MaestroDetalle<ItemCalendario>
                Maestro={
                    <>
                        <h2>{t("calendario.calendarios")}</h2>
                        <Listado<ItemCalendario>
                            metaTabla={metaTablaCalendario}
                            criteria={calendarios.criteria}
                            tarjeta={TarjetaCalendario}
                            entidades={calendarios.lista}
                            totalEntidades={calendarios.total}
                            seleccionada={calendarios.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_calendario_solicitado")}>
                                        {t("calendario.nuevoCalendario")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("calendario_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetalleCalendario id={calendarios.activo} publicar={emitir} />}
                seleccionada={calendarios.activo}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && (
                <CrearCalendario publicar={emitir} />
            )}
        </div>
    );
};

const TarjetaCalendario = (calendario: ItemCalendario) => {
    return (
        <div className="tarjeta-calendario" key={calendario.id}>
            <div className="tarjeta-calendario-descripcion">{calendario.descripcion}</div>
            <div className="tarjeta-calendario-ambito">
                {tEmpresa(`calendario.ambitos.${calendario.ambito}`)}
                {calendario.padreDescripcion ? ` · ${calendario.padreDescripcion}` : ""}
            </div>
        </div>
    );
};

const NombreEmpresaCalendario = ({ calendario }: { calendario: ItemCalendario }) => {
    const t = useTEmpresa();
    const nombres = useNombresEmpresa();
    return <>{calendario.empresaId ? (nombres[calendario.empresaId] ?? calendario.empresaId) : t("calendario.compartido")}</>;
};
