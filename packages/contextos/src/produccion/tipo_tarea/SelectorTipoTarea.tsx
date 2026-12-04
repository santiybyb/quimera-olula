import { PropsSelectorMaestro, SelectorMaestro } from "../comun/componentes/SelectorMaestro.tsx";
import { criteriaTodos } from "../comun/dominio.ts";
import { getTiposTarea } from "./infraestructura.ts";
import { tProduccion } from "../i18n/index.ts";

const cargar = async () =>
    (await getTiposTarea(criteriaTodos)).datos.map((t) => ({ valor: t.id, descripcion: `${t.id} - ${t.descripcion}` }));

/** Selector de tipo de tarea (necesita `produccion.tipo_tarea` para listarlos). */
export const SelectorTipoTarea = (
    { label = tProduccion("tipo_tarea.selector"), nombre = "tipoTareaId", ...props }: PropsSelectorMaestro
) => (
    <SelectorMaestro label={label} nombre={nombre} cargar={cargar} regla="produccion.tipo_tarea" {...props} />
);
