import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { useMemo } from "react";
import { columnasTareas } from "../../tarea/ColumnasTarea.tsx";
import { TareaProduccion } from "../../tarea/diseño.ts";
import { OrdenProduccion } from "../diseño.ts";
import { useTProduccion } from "#/produccion/i18n/index.ts";

/** Tareas del proceso de la orden con sus acciones; tras cada una se recarga la orden. */
export const TareasOrden = ({ orden, recargar }: { orden: OrdenProduccion; recargar: () => Promise<void> }) => {
    const t = useTProduccion();
    const metaTabla = useMemo(() => columnasTareas({ trasAccion: recargar }), [recargar]);
    if (orden.tareas.length === 0)
        return (
            <p className="nota-orden">
                {orden.lanzada
                    ? t("orden.lanzadaSinTareas")
                    : t("orden.sinTareas")}
            </p>
        );
    return (
        <div className="TareasOrden">
            <QTabla<TareaProduccion> metaTabla={metaTabla} datos={orden.tareas} cargando={false} orden={[]} />
        </div>
    );
};
