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
import { CrearCentroTrabajo } from "../crear/CrearCentroTrabajo.js";
import { DetalleCentroTrabajo } from "../detalle/DetalleCentroTrabajo.js";
import { CentroTrabajo } from "../diseño.js";
import "./MaestroConDetalleCentroTrabajo.css";
import { getMaquina } from "./maquina.js";

const metaTablaCentroTrabajo: MetaTabla<CentroTrabajo> = [
    { id: "descripcion", get cabecera() { return tEmpresa("centroTrabajo.descripcion"); } },
    { id: "empresaNombre", get cabecera() { return tEmpresa("centroTrabajo.empresa"); } },
    { id: "ciudad", get cabecera() { return tEmpresa("centroTrabajo.ciudad"); } },
    { id: "calendarioDescripcion", get cabecera() { return tEmpresa("centroTrabajo.calendario"); } },
];

export const MaestroConDetalleCentroTrabajo = () => {

    const t = useTEmpresa();
    const criteriaBase = useMemo(() => criteriaDefecto, []);

    const { id, criteria } = getUrlParams();
    const criteriaInicial = criteria.filtro.length > 0 ? criteria : criteriaBase;

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        centrosTrabajo: listaActivaEntidadesInicial<CentroTrabajo>(id, criteriaInicial),
    });

    const { estado, centrosTrabajo } = ctx;

    useUrlParams(centrosTrabajo.activo, centrosTrabajo.criteria);

    useEffect(() => {
        emitir("recarga_de_centros_trabajo_solicitada", centrosTrabajo.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="CentroTrabajo">
            <MaestroDetalle<CentroTrabajo>
                Maestro={
                    <>
                        <h2>{t("centroTrabajo.centrosTrabajo")}</h2>
                        <Listado<CentroTrabajo>
                            metaTabla={metaTablaCentroTrabajo}
                            criteria={centrosTrabajo.criteria}
                            modoInicial="tarjetas"
                            tarjeta={TarjetaCentroTrabajo}
                            entidades={centrosTrabajo.lista}
                            totalEntidades={centrosTrabajo.total}
                            seleccionada={centrosTrabajo.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_centro_trabajo_solicitado")}>
                                        {t("centroTrabajo.nuevoCentroTrabajo")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("centro_trabajo_seleccionado", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetalleCentroTrabajo id={centrosTrabajo.activo} publicar={emitir} />}
                seleccionada={centrosTrabajo.activo}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && (
                <CrearCentroTrabajo publicar={emitir} />
            )}
        </div>
    );
};

const TarjetaCentroTrabajo = (centro: CentroTrabajo) => {
    return (
        <div className="tarjeta-centro-trabajo" key={centro.id}>
            <div className="tarjeta-centro-trabajo-descripcion">{centro.descripcion}</div>
            <div className="tarjeta-centro-trabajo-empresa">{centro.empresaNombre}</div>
            <div className="tarjeta-centro-trabajo-ciudad">{centro.ciudad}</div>
        </div>
    );
};
