import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useCallback, useEffect, useState } from "react";
import { formatearCantidad } from "../../orden/dominio.ts";
import { AccionesTarea } from "../acciones/AccionesTarea.tsx";
import { TareaProduccion } from "../diseño.ts";
import { duracion, etiquetaEstadoTarea, fechaHora, textoInicialFinal, textoTrabajador } from "../dominio.ts";
import { getTarea } from "../infraestructura.ts";
import { useTProduccion } from "#/produccion/i18n/index.ts";

/**
 * Detalle de una tarea de producción (solo lectura) con sus acciones. `version` cambia cuando
 * se opera una tarea desde la lista: entonces se vuelve a leer.
 */
export const DetalleTarea = ({
    id,
    version,
    trasAccion,
    cerrar,
}: {
    id?: string;
    version: number;
    trasAccion: () => Promise<void>;
    cerrar: () => void;
}) => {
    const t = useTProduccion();
    const [tarea, setTarea] = useState<TareaProduccion | null>(null);

    const leer = useCallback(async () => {
        if (!id) return;
        setTarea(await getTarea(id));
    }, [id]);

    useEffect(() => {
        setTarea(null);
        leer();
    }, [leer, version]);

    if (!id || !tarea) return null;

    return (
        <Detalle<TareaProduccion>
            id={id}
            entidad={tarea}
            setEntidad={() => {}}
            obtenerTitulo={(t) => `${t.id} · ${t.descripcion || t.codigo}`}
            obtenerEstado={(t) => <EtiquetaEstado {...etiquetaEstadoTarea(t.estado)} />}
            cerrarDetalle={cerrar}
        >
            <div className="DetalleTareaProduccion">
                <AccionesTarea tarea={tarea} trasAccion={trasAccion} />
                <quimera-formulario>
                    <QInput label={t("tarea.orden")} nombre="ordenId" valor={tarea.ordenId} soloLectura />
                    <QInput label={t("tarea.lote")} nombre="loteId" valor={tarea.loteId} soloLectura />
                    <QInput label={t("tarea.articulo")} nombre="articulo"
                        valor={tarea.articulo ? `${tarea.articuloId} - ${tarea.articulo}` : tarea.articuloId} soloLectura />
                    <QInput label={t("tarea.cantidad")} nombre="cantidad" valor={formatearCantidad(tarea.cantidad)} soloLectura />
                    <QInput label={t("tarea.tareaDelProceso")} nombre="codigo" valor={tarea.codigo} soloLectura />
                    <QInput label={t("tarea.tipoDeProceso")} nombre="tipoProcesoId" valor={tarea.tipoProcesoId} soloLectura />
                    <QInput label={t("tarea.centroDeCoste")} nombre="centroId" valor={tarea.centroId} soloLectura />
                    <QInput label={t("tarea.inicialFinal")} nombre="inicialFinal" valor={textoInicialFinal(tarea)} soloLectura />
                    <QInput label={t("tarea.realizadaPor")} nombre="realizadaPor" valor={textoTrabajador(tarea)} soloLectura />
                    <QInput label={t("tarea.inicio")} nombre="inicio" valor={fechaHora(tarea.diaInicio, tarea.tiempoInicio)} soloLectura />
                    <QInput label={t("tarea.fin")} nombre="fin" valor={fechaHora(tarea.diaFin, tarea.tiempoFin)} soloLectura />
                    <QInput label={t("tarea.duracion")} nombre="duracion" valor={tarea.diaFin ? duracion(tarea.intervalo) : ""} soloLectura />
                    <QInput label={t("tarea.tiempoInvertido")} nombre="tiempoInvertido"
                        valor={formatearCantidad(tarea.tiempoInvertido)} soloLectura />
                </quimera-formulario>
            </div>
        </Detalle>
    );
};
