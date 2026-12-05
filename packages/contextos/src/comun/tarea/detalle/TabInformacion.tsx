import { Link } from "react-router";
import { enlaceVinculo } from "../../pendientes/dominio.ts";
import { useTComun } from "../../i18n/index.ts";
import { Tarea } from "../diseño.js";
import { fechaCorta, fechaHoraCorta } from "../dominio.js";
import "./TabInformacion.css";

/** Datos de solo lectura: el vínculo (con enlace si el usuario puede abrirlo) y quién la creó y cerró. */
export const TabInformacion = ({ tarea }: { tarea: Tarea }) => {

    const t = useTComun();
    const enlace = tarea.vinculoRecurso
        ? enlaceVinculo({
            recurso: tarea.vinculoRecurso,
            id: tarea.vinculoId,
            descripcion: tarea.vinculoDescripcion || null,
        })
        : null;

    return (
        <div className="TabInformacion">
            <dl>
                <dt>{t("tarea.vinculo")}</dt>
                <dd>
                    {!enlace && t("tarea.sinVinculo")}
                    {enlace && (enlace.habilitado && enlace.ruta
                        ? <Link to={enlace.ruta}>{enlace.texto}</Link>
                        : <span aria-disabled="true">{enlace.texto}</span>)}
                </dd>
                <dt>{t("tarea.creadaPor")}</dt>
                <dd>{tarea.creadaPor} · {fechaCorta(tarea.creadaEn)}</dd>
                {tarea.iniciadaPor && (
                    <>
                        <dt>{t("tarea.iniciadaPor")}</dt>
                        <dd>{tarea.iniciadaPor} · {fechaHoraCorta(tarea.iniciadaEn)}</dd>
                    </>
                )}
                {tarea.hechaPor && (
                    <>
                        <dt>{t("tarea.hechaPor")}</dt>
                        <dd>{tarea.hechaPor} · {fechaHoraCorta(tarea.hechaEn)}</dd>
                    </>
                )}
            </dl>
        </div>
    );
};
