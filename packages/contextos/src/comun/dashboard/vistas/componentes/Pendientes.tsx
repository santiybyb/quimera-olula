import { useMemo } from "react";
import { useTComun } from "../../../i18n/index.ts";
import { hoyISO } from "../../../pendientes/dominio.ts";
import { usePendientes } from "../../../pendientes/usePendientes.ts";
import { ListaPendientes } from "../../../pendientes/vistas/ListaPendientes.tsx";
import { ComponenteDashboard } from "../../diseño.ts";
import { MarcoComponente } from "./MarcoComponente.tsx";

/**
 * Pendientes del usuario (de todas las fuentes). Los que no tienen fecha también salen;
 * los vencidos se resaltan. Con `opciones.agrupar` se agrupan por origen.
 */
export const Pendientes = ({ componente }: { componente: ComponenteDashboard }) => {
  const t = useTComun();
  const { datos, cargando, error } = usePendientes();
  const hoy = useMemo(() => hoyISO(), []);

  return (
    <MarcoComponente
      titulo={componente.titulo}
      cargando={cargando}
      error={error}
      vacio={datos.datos.length === 0}
      pie={
        datos.errores.length > 0 ? (
          <p className="aviso-pendientes" role="status">
            {t("pendientes.avisoErrores", { origenes: datos.errores.join(", ") })}
          </p>
        ) : undefined
      }
    >
      <ListaPendientes
        pendientes={datos.datos}
        fuentes={datos.fuentes}
        agrupar={componente.opciones.agrupar}
        hoy={hoy}
      />
    </MarcoComponente>
  );
};
