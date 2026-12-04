import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useTVentas } from "../../i18n/index.ts";

export const AprobarPresupuesto = ({
  publicar,
}: {
  publicar: (evento: string, payload?: unknown) => void | Promise<void>;
}) => {
  const t = useTVentas();
  // Se espera a que termine la aprobación (crea el pedido): mientras tanto el modal tiene bloqueado
  // «Aceptar». Sin el await se soltaba enseguida y un segundo clic lanzaba otra aprobación.
  const aprobar = async () => {
    await publicar("aprobacion_lista");
  };

  return (
    <QModalConfirmacion
      nombre="confirmarAprobarPresupuesto"
      abierto={true}
      titulo={t("presupuesto.aprobar.titulo")}
      mensaje={t("presupuesto.aprobar.mensaje")}
      onCerrar={() => publicar("aprobacion_cancelada")}
      onAceptar={aprobar}
    />
  );
};
