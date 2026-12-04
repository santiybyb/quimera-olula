import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { CategoriaReglas, ReglaAnidada } from "../../diseño.ts";
import { AccionesRegla } from "./Acciones.tsx";
import { SubReglaItem } from "./SubReglaItem.tsx";

const descripcionRegla = (descripcion: string): string =>
  descripcion.split(" - ")[1]?.trim().replace(/_/g, " ") || descripcion;

export const ReglaItem = ({
  regla,
  grupoId,
  emitir,
  abierta,
  reglaGeneral,
}: {
  regla: ReglaAnidada;
  grupoId: string;
  emitir: EmitirEvento;
  abierta: boolean;
  reglaGeneral?: CategoriaReglas;
}) => (
  <div className="categoria-item">
    <div className="reglaItem">
      {regla.hijos && regla.hijos.length > 0 ? (
        <button
          type="button"
          className={"reglaDescripcion reglaToggle" + (abierta ? " abierto" : "")}
          aria-expanded={abierta}
          onClick={() => emitir("TOGGLE_REGLA", regla.id)}
        >
          <QIcono nombre="derecha" tamaño="sm" />
          {descripcionRegla(regla.descripcion)}
        </button>
      ) : (
        <div className="reglaDescripcion">
          {descripcionRegla(regla.descripcion)}
        </div>
      )}
      <AccionesRegla
        regla={regla}
        grupoId={grupoId}
        emitir={emitir}
        reglaGeneral={reglaGeneral}
      />
    </div>
    {regla.hijos &&
      regla.hijos.length > 0 &&
      abierta &&
      regla.hijos.map((hijo) => (
        <SubReglaItem
          key={hijo.id}
          regla={hijo}
          padre={regla}
          grupoId={grupoId}
          emitir={emitir}
          reglaGeneral={reglaGeneral}
        />
      ))}
  </div>
);
