import { MaestroInforme } from "#/comun/informe_documentos/componentes/MaestroInforme.tsx";
import "#/comun/informe_documentos/componentes/InformesDocumentos.css";
import { useMemo } from "react";
import { useTProduccion } from "../i18n/index.ts";
import "./InformeTareas.css";
import { informeTareas } from "./pestañas.ts";

/** Producción > Informe de tareas: fichas de criterios y tareas con sus tiempos. */
export const InformeTareas = () => {
    const t = useTProduccion();
    const pestaña = useMemo(() => informeTareas(t), [t]);
    return (
        <div className="InformesDocumentos InformeTareas">
            <h2>{t("informe_tareas.titulo")}</h2>
            <MaestroInforme pestaña={pestaña} />
        </div>
    );
};
