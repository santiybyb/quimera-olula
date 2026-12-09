import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { CategoriaReglas } from "../../diseño.ts";
import { AccionesCategoria } from "./Acciones.tsx";
import { ReglaItem } from "./ReglaItem.tsx";
import { tAuth } from "#/auth/i18n/index.ts";

export const Categoria = ({
  categoria,
  estaAbierta,
  grupoId,
  emitir,
  reglasAbiertas,
  reglaGeneral,
}: {
  categoria: CategoriaReglas;
  estaAbierta: boolean;
  grupoId: string;
  emitir: EmitirEvento;
  reglasAbiertas: Record<string, boolean>;
  reglaGeneral?: CategoriaReglas;
}) => (
  <div className="categoria-reglas">
    <div
      className={
        "categoria-header" +
        (estaAbierta ? " abierto" : "") +
        (categoria.reglas.length === 0 ? " sin-toggle" : "")
      }
      onClick={
        categoria.reglas.length > 0
          ? () => emitir("TOGGLE_CATEGORIA", categoria.id)
          : undefined
      }
    >
      <h3>
        {categoria.reglas.length > 0 && (
          <QIcono nombre="derecha" tamaño="sm" />
        )}
        {categoria.descripcion}
      </h3>
      {categoria.reglas.length === 0 && (
        <AccionesCategoria
          categoria={categoria}
          grupoId={grupoId}
          reglaGeneral={reglaGeneral}
          emitir={emitir}
        />
      )}
    </div>
    {estaAbierta && (
      <div className="Categoria">
        {categoria.reglas.length === 0 && (
          <div className="sin-reglas">{tAuth("grupos.noHayReglasEnEstaCategoria")}</div>
        )}
        {categoria.reglas.map((regla) => (
          <ReglaItem
            key={regla.id}
            regla={regla}
            grupoId={grupoId}
            emitir={emitir}
            reglaGeneral={reglaGeneral}
            abierta={!!reglasAbiertas[regla.id]}
          />
        ))}
      </div>
    )}
  </div>
);
