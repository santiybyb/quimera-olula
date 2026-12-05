import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { Link } from "react-router";
import { Tarea } from "#/comun/tarea/diseño.ts";
import { esAbierta, textoFechaTarea } from "#/comun/tarea/dominio.ts";
import { tComun } from "#/comun/i18n/index.ts";
import { useTProyectos } from "#/proyectos/i18n/index.ts";
import "./TareasProyecto.css";

/**
 * Pestaña «Tareas» del proyecto: las tareas genéricas vinculadas a él y el botón para crear una
 * ya vinculada (el modal lo orquesta el detalle con el estado CREANDO_TAREA).
 */
export const TareasProyecto = ({
    tareas,
    publicar,
}: {
    tareas: Tarea[];
    publicar: EmitirEvento;
}) => {
    const t = useTProyectos();

    return (
        <div className="TareasProyecto">
            <div className="maestro-botones">
                <QBoton onClick={() => publicar("alta_tarea_solicitada")}>
                    {t("proyecto.nuevaTarea")}
                </QBoton>
            </div>
            {tareas.length === 0 ? (
                <p className="tareas-proyecto-vacio">{t("proyecto.sinTareas")}</p>
            ) : (
                <ul className="tareas-proyecto-lista">
                    {tareas.map((tarea) => (
                        <li
                            key={tarea.id}
                            className="tarea-proyecto"
                            data-cerrada={!esAbierta(tarea) || undefined}
                        >
                            <Link to={`/comun/tarea?id=${encodeURIComponent(tarea.id)}`}>{tarea.titulo}</Link>
                            <span className="tarea-proyecto-datos">
                                {tComun(`tarea.estados.${tarea.estado}`)} · {tarea.responsableNombre}
                                {tarea.fecha ? ` · ${textoFechaTarea(tarea)}` : ""}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
