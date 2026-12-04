import { Tab } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { EntradasSalidasLote } from "../diseño.ts";
import { ArbolTrazabilidad } from "./ArbolTrazabilidad.tsx";
import { MovimientosLote } from "./MovimientosLote.tsx";
import { tProduccion } from "../../i18n/index.ts";

/**
 * Las pestañas de trazabilidad de un lote («Movimientos», «Hacia atrás», «Hacia delante») para
 * meterlas en unas `Tabs` (la ficha del lote de almacén y la pantalla de trazabilidad).
 */
export const pestanasTrazabilidad = (
    loteId: string,
    opciones: {
        abrirLote?: (loteId: string) => void;
        alCargarMovimientos?: (datos: EntradasSalidasLote | null) => void;
    } = {},
) => [
    <Tab key="tab-movimientos-lote" label={tProduccion("trazabilidad.movimientos")}>
        <MovimientosLote loteId={loteId} alCargar={opciones.alCargarMovimientos} />
    </Tab>,
    <Tab key="tab-trazabilidad-atras" label={tProduccion("trazabilidad.haciaAtras")}>
        <ArbolTrazabilidad loteId={loteId} sentido="atras" abrirLote={opciones.abrirLote} />
    </Tab>,
    <Tab key="tab-trazabilidad-adelante" label={tProduccion("trazabilidad.haciaDelante")}>
        <ArbolTrazabilidad loteId={loteId} sentido="adelante" abrirLote={opciones.abrirLote} />
    </Tab>,
];
