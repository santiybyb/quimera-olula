import { ReciboCompra } from "../../diseño.js";
import { metaTablaReciboCompra } from "../../maestro/metatabla_recibo_compra.js";
import { tTesoreria } from "../../../i18n/index.ts";
import { RecibosAgrupados } from "../../../comun/componentes/RecibosAgrupados.tsx";

export const RecibosAgrupadosCompra = ({ recibos }: { recibos: ReciboCompra[] }) => (
  <RecibosAgrupados
    titulo={tTesoreria("recibo_compra.recibosAgrupados")}
    recibos={recibos}
    metaTabla={metaTablaReciboCompra}
  />
);
