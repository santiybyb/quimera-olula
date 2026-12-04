import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useEffect, useState } from "react";
import { formatearCantidad } from "../../orden/dominio.ts";
import { fechaHora } from "../../tarea/dominio.ts";
import { TareaTerminal, TramoTerminal } from "../diseño.ts";
import { textoError } from "../dominio.ts";
import { deleteTramo, getTramosTarea } from "../infraestructura.ts";
import { useTProduccion } from "#/produccion/i18n/index.ts";

/** Estados en que se pueden editar y borrar los tramos (ciclo de vida de la tarea). */
const ESTADOS_EDITABLES = ["EN CURSO", "EN PAUSA", "TERMINADA"];

/**
 * Panel «Tramos» de la tarea leída: trabajador, cantidad, inicio y fin de cada tramo, con
 * Editar (reabre la pantalla de consumos precargada) y Borrar (con confirmación).
 */
export const TramosTarea = ({
    tarea,
    version,
    onEditar,
    onBorrado,
    onError,
}: {
    tarea: TareaTerminal;
    version: number;
    onEditar: (tramo: TramoTerminal) => void;
    onBorrado: (texto: string) => void;
    onError: (texto: string) => void;
}) => {
    const t = useTProduccion();
    const [tramos, setTramos] = useState<TramoTerminal[] | null>(null);
    const [borrando, setBorrando] = useState<TramoTerminal | null>(null);

    useEffect(() => {
        let vigente = true;
        setTramos(null);
        getTramosTarea(tarea.id)
            .then((leidos) => vigente && setTramos(leidos))
            .catch((e) => vigente && onError(textoError(e)));
        return () => {
            vigente = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tarea.id, version]);

    const editables = ESTADOS_EDITABLES.includes(tarea.estado);

    const borrar = async () => {
        const tramo = borrando;
        setBorrando(null);
        if (!tramo) return;
        try {
            await deleteTramo(tarea.id, tramo.id);
            onBorrado(t("terminal.tramoBorrado", { cantidad: formatearCantidad(tramo.cantidad), tarea: tarea.id }));
        } catch (e) {
            onError(textoError(e));
        }
    };

    return (
        <section className="TramosTarea" aria-label={t("terminal.tramosDeLaTarea")}>
            <h3>{t("terminal.tramosDe", { tarea: tarea.id })}</h3>
            {tramos === null ? (
                <p className="nota-consumos">{t("terminal.cargando")}</p>
            ) : tramos.length === 0 ? (
                <p className="nota-consumos">{t("terminal.sinTramosDeclarados")}</p>
            ) : (
                <div className="tabla-desplazable">
                <table className="tabla-tramos">
                    <thead>
                        <tr>
                            <th>{t("terminal.trabajador")}</th>
                            <th className="numero">{t("terminal.cantidad")}</th>
                            <th>{t("terminal.inicio")}</th>
                            <th>{t("terminal.fin")}</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {tramos.map((tr) => (
                            <tr key={tr.id} data-tramo={tr.id}>
                                <td>{tr.trabajadorId}{tr.trabajador ? ` - ${tr.trabajador}` : ""}</td>
                                <td className="numero">{formatearCantidad(tr.cantidad)}</td>
                                <td>{fechaHora(tr.diaInicio, tr.tiempoInicio)}</td>
                                <td>{fechaHora(tr.diaFin, tr.tiempoFin)}</td>
                                <td className="acciones-tramo">
                                    <button type="button" className="boton-terminal secundario pequeno" disabled={!editables} onClick={() => onEditar(tr)}>
                                        {t("terminal.editar")}
                                    </button>
                                    <button type="button" className="boton-terminal peligro pequeno" disabled={!editables} onClick={() => setBorrando(tr)}>
                                        {t("terminal.borrar")}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            )}

            {borrando && (
                <QModalConfirmacion
                    nombre="borrarTramoTerminal"
                    abierto={true}
                    titulo={t("terminal.borrarTramo")}
                    mensaje={t("terminal.textoBorrarTramo", { cantidad: formatearCantidad(borrando.cantidad), trabajador: borrando.trabajadorId })}
                    onCerrar={() => setBorrando(null)}
                    onAceptar={borrar}
                />
            )}
        </section>
    );
};
