import { MetaTabla } from "@olula/componentes/index.js";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { Entidad } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.js";

/** Los recibos que agrupa un recibo de grupo, de cobro o de pago. */
export const RecibosAgrupados = <T extends Entidad>({
  titulo,
  recibos,
  metaTabla,
}: {
  titulo: string;
  recibos: T[];
  metaTabla: MetaTabla<T>;
}) => (
  <div className="RecibosAgrupados">
    <h3>{titulo}</h3>

    <ListadoSemiControlado
      metaTabla={metaTabla}
      entidades={recibos}
      totalEntidades={recibos.length}
      cargando={false}
      seleccionada={null}
      onSeleccion={() => null}
      criteriaInicial={criteriaDefecto}
      onCriteriaChanged={() => null}
      modo="tabla"
    />
  </div>
);
