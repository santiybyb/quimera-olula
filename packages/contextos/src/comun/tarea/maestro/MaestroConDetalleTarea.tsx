import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { Listado } from "@olula/componentes/maestro/Listado.js";
import { MaestroDetalle } from "@olula/componentes/maestro/MaestroDetalle.tsx";
import {
    filtroFechas,
    getMetaFiltroDefecto,
    MetaFiltro,
} from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.js";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { getUrlParams, useUrlParams } from "@olula/lib/url-params.js";
import { useEffect, useMemo } from "react";
import { tComun, useTComun } from "../../i18n/index.ts";
import { CrearTarea } from "../crear/CrearTarea.js";
import { DetalleTarea } from "../detalle/DetalleTarea.js";
import { Tarea } from "../diseño.js";
import {
    ambitoPorDefecto, ambitosTarea, filtroEnLista, opcionesEstadoTarea, opcionesPrioridadTarea,
    ordenTareasDefecto, tareaVencida, textoFechaTarea, valoresEnLista,
} from "../dominio.js";
import { ResponsableTarea } from "../etiquetas/ResponsableTarea.tsx";
import { EtiquetaEstadoTarea, EtiquetaPrioridadTarea, FechaTarea } from "../etiquetas/EtiquetasTarea.tsx";
import { hoyISO } from "../../pendientes/dominio.ts";
import "./MaestroConDetalleTarea.css";
import { getMaquina } from "./maquina.js";

// Los ids son los campos del servidor: son los que viajan al ordenar o filtrar por la columna.
const metaTablaTarea: MetaTabla<Tarea> = [
    { id: "titulo", get cabecera() { return tComun("tarea.titulo"); } },
    {
        id: "estado",
        get cabecera() { return tComun("tarea.estado"); },
        render: (t: Tarea) => <EtiquetaEstadoTarea estado={t.estado} />,
    },
    {
        id: "prioridad",
        get cabecera() { return tComun("tarea.prioridad"); },
        render: (t: Tarea) => <EtiquetaPrioridadTarea prioridad={t.prioridad} enLista />,
    },
    {
        id: "responsable_nombre",
        get cabecera() { return tComun("tarea.responsable"); },
        render: (t: Tarea) => <ResponsableTarea tarea={t} />,
    },
    {
        id: "fecha",
        get cabecera() { return tComun("tarea.fecha"); },
        render: (t: Tarea) => <FechaTarea texto={textoFechaTarea(t)} vencida={tareaVencida(t, hoyISO())} />,
    },
    {
        id: "vinculo_descripcion",
        get cabecera() { return tComun("tarea.vinculo"); },
        render: (t: Tarea) => t.vinculoDescripcion || t.vinculoId,
    },
];

/** Los de las columnas, salvo estado y prioridad (multiselectores) y fecha (intervalo). */
const metaFiltroTarea: MetaFiltro = {
    ...getMetaFiltroDefecto(metaTablaTarea),
    estado: {
        id: "estado",
        get label() { return tComun("tarea.estado"); },
        tipo: "multiseleccion",
        opciones: opcionesEstadoTarea,
        filtro: filtroEnLista("estado"),
        fromFiltro: valoresEnLista("estado"),
    },
    prioridad: {
        id: "prioridad",
        get label() { return tComun("tarea.prioridad"); },
        tipo: "multiseleccion",
        opciones: opcionesPrioridadTarea,
        filtro: filtroEnLista("prioridad"),
        fromFiltro: valoresEnLista("prioridad"),
    },
    fecha: {
        id: "fecha",
        get label() { return tComun("tarea.fecha"); },
        tipo: "intervalo_fechas",
        filtro: (v) => filtroFechas("fecha", v),
    },
};

export const MaestroConDetalleTarea = () => {

    const t = useTComun();
    const criteriaBase = useMemo(() => ({ ...criteriaDefecto, orden: ordenTareasDefecto }), []);

    const { id, criteria } = getUrlParams(ordenTareasDefecto);
    const criteriaInicial = criteria.filtro.length > 0 ? criteria : criteriaBase;

    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        tareas: listaActivaEntidadesInicial<Tarea>(id, criteriaInicial),
        ambito: ambitoPorDefecto,
    });

    const { estado, tareas, ambito } = ctx;

    useUrlParams(tareas.activo, tareas.criteria, ordenTareasDefecto);

    useEffect(() => {
        emitir("recarga_de_tareas_solicitada", tareas.criteria);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="Tarea">
            <MaestroDetalle<Tarea>
                Maestro={
                    <>
                        <h2>{t("tarea.tareas")}</h2>
                        <div className="ambitos-tarea" role="group" aria-label={t("tarea.ambito")}>
                            {ambitosTarea.map((a) => (
                                <QBoton
                                    key={a}
                                    tamaño="pequeño"
                                    variante={a === ambito ? "solido" : "borde"}
                                    onClick={() => emitir("ambito_cambiado", a)}
                                    props={{ "aria-pressed": a === ambito }}
                                >
                                    {t(`tarea.ambitos.${a}`)}
                                </QBoton>
                            ))}
                        </div>
                        <Listado<Tarea>
                            metaTabla={metaTablaTarea}
                            metaFiltro={metaFiltroTarea}
                            criteria={tareas.criteria}
                            tarjeta={TarjetaTarea}
                            entidades={tareas.lista}
                            totalEntidades={tareas.total}
                            seleccionada={tareas.activo}
                            renderAcciones={() => (
                                <div className="maestro-botones">
                                    <QBoton onClick={() => emitir("crear_tarea_solicitado")}>
                                        {t("tarea.nuevaTarea")}
                                    </QBoton>
                                </div>
                            )}
                            onSeleccion={(payload) => emitir("tarea_seleccionada", payload)}
                            onCriteriaChanged={(payload) => emitir("criteria_cambiado", payload)}
                            onSiguientePagina={(payload) => emitir("siguiente_pagina", payload)}
                        />
                    </>
                }
                Detalle={<DetalleTarea id={tareas.activo} publicar={emitir} />}
                seleccionada={tareas.activo}
                modoDisposicion="maestro-50"
            />

            {estado === "CREANDO" && (
                <CrearTarea publicar={emitir} />
            )}
        </div>
    );
};

const TarjetaTarea = (tarea: Tarea) => {
    return (
        <div className="tarjeta-tarea" key={tarea.id}>
            <div className="tarjeta-tarea-titulo">{tarea.titulo}</div>
            <div className="tarjeta-tarea-estado">
                <EtiquetaEstadoTarea estado={tarea.estado} />
                <EtiquetaPrioridadTarea prioridad={tarea.prioridad} enLista soloIcono />
                <ResponsableTarea tarea={tarea} />
                <FechaTarea texto={textoFechaTarea(tarea)} vencida={tareaVencida(tarea, hoyISO())} />
            </div>
        </div>
    );
};
