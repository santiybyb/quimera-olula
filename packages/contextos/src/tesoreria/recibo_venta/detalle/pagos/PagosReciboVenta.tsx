import { ValorConEnlace } from "@olula/componentes/atomos/qenlace_ficha.tsx";
import { textoIncidencia } from "#/tesoreria/cobro_online/dominio.ts";
import { MetaTabla } from "@olula/componentes/atomos/qtablacontrolada.tsx";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { MovimientoRecibo } from "../../diseño.js";
import { tTesoreria } from "../../../i18n/index.ts";

const NOMBRE_PASARELA: Record<string, string> = { stripe: "Stripe" };

/** El pago o reembolso en la pasarela (Stripe): enlace a su panel y lo que haya que revisar. */
const Pasarela = ({ pago }: { pago: MovimientoRecibo }) => {
  if (!pago.pasarela) return null;
  const nombre =
    (NOMBRE_PASARELA[pago.pasarela] ?? pago.pasarela) +
    (pago.modoPasarela === "test" ? " (test)" : "");

  return (
    <span className="pasarela">
      {pago.urlPanel ? (
        <ValorConEnlace href={pago.urlPanel} etiqueta={tTesoreria("recibo_venta.abrirElPagoEnElPanel", { nombre })}>
          {nombre}
        </ValorConEnlace>
      ) : (
        nombre
      )}
      {pago.incidenciaPasarela && (
        <span className="incidencia">{textoIncidencia(pago.incidenciaPasarela)}</span>
      )}
    </span>
  );
};

const metaTablaPagos: MetaTabla<MovimientoRecibo> = [
  { id: "fecha", get cabecera() { return tTesoreria("recibo_venta.fecha"); }, tipo: "fecha" },
  { id: "tipo", get cabecera() { return tTesoreria("recibo_venta.tipo"); }, tipo: "texto" },
  { id: "estado", get cabecera() { return tTesoreria("recibo_venta.estado"); }, tipo: "booleano" },
  {
    id: "pasarela",
    get cabecera() { return tTesoreria("recibo_venta.tarjeta"); },
    render: (pago) => <Pasarela pago={pago} />,
  },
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
