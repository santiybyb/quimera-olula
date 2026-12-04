import { ReciboVenta } from "../../diseño.js";
import { metaTablaReciboVenta } from "../../maestro/metatabla_recibo_venta.js";
import { tTesoreria } from "../../../i18n/index.ts";
import { RecibosAgrupados as RecibosAgrupadosComun } from "../../../comun/componentes/RecibosAgrupados.tsx";

export const RecibosAgrupados = ({ recibos }: { recibos: ReciboVenta[] }) => (
  <RecibosAgrupadosComun
    titulo={tTesoreria("recibo_venta.recibosAgrupados")}
    recibos={recibos}
    metaTabla={metaTablaReciboVenta}
  />
);
