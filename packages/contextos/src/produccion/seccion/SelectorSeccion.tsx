import { PropsSelectorMaestro, SelectorMaestro } from "../comun/componentes/SelectorMaestro.tsx";
import { criteriaTodos } from "../comun/dominio.ts";
import { getSecciones } from "./infraestructura.ts";
import { tProduccion } from "../i18n/index.ts";

const cargar = async () =>
    (await getSecciones(criteriaTodos)).datos.map((s) => ({ valor: s.id, descripcion: `${s.id} - ${s.descripcion}` }));

/** Selector de sección de producción (necesita `produccion.seccion` para listarlas). */
export const SelectorSeccion = ({ label = tProduccion("seccion.selector"), nombre = "seccionId", ...props }: PropsSelectorMaestro) => (
    <SelectorMaestro label={label} nombre={nombre} cargar={cargar} regla="produccion.seccion" {...props} />
);
