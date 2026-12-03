import { AlmacenCentral } from "./componentes/AlmacenCentral.tsx";
import { SelectorConBuscador } from "./componentes/SelectorConBuscador.tsx";

/** Selectores de maestros de El Ganso: autocompletar con "Ver todos" en vez de desplegable. */
export class FactoryComunCentral {
    static selector_opciones = SelectorConBuscador;
    static selector_almacen = AlmacenCentral;
}
