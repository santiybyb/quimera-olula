import { MetaTabla } from "@olula/componentes/atomos/qtablacontrolada.tsx";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { MovimientoRecibo } from "../../diseño.js";
import { tTesoreria } from "../../../i18n/index.ts";

const metaTablaPagos: MetaTabla<MovimientoRecibo> = [
  { id: "fecha", get cabecera() { return tTesoreria("recibo_venta.fecha"); }, tipo: "fecha" },
  { id: "tipo", get cabecera() { return tTesoreria("recibo_venta.tipo"); }, tipo: "texto" },
];

export const PagosReciboVenta = ({ pagos }: { pagos: MovimientoRecibo[] }) => {
  return (
    <div className="PagosReciboVenta">
      <h3>{tTesoreria("recibo_venta.pagosYDevoluciones")}</h3>

      <ListadoSemiControlado
        metaTabla={metaTablaPagos}
        entidades={pagos}
        totalEntidades={pagos.length}
        cargando={false}
        seleccionada={null}
        onSeleccion={() => null}
        criteriaInicial={criteriaDefecto}
        onCriteriaChanged={() => null}
        modo="tabla"
      />
    </div>
  );
};
