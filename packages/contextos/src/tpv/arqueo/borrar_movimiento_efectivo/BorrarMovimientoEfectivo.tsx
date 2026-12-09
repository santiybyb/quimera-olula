import { QModalConfirmacion } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useCallback } from "react";
import { ArqueoTpv } from "../diseño.ts";
import { patchBorrarMovimiento } from "../infraestructura.ts";
import { useTTpv } from "#/tpv/i18n/index.ts";
// import "./BorrarMovimientoEfectivo.css";

export const BorrarMovimientoEfectivo = ({
  publicar,
  idMovimiento,
  arqueo,
}: {
  publicar: EmitirEvento;
  idMovimiento: string;
  arqueo: ArqueoTpv;
}) => {
  const t = useTTpv();
  const borrar = useCallback(
    async () => {
      await patchBorrarMovimiento(arqueo.id, idMovimiento);
      publicar("movimiento_borrado");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [publicar]
  );

  const cancelar = useCallback(
    () => publicar("borrado_de_movimiento_cancelado"),
    [publicar]
  );

  return (
    <QModalConfirmacion
      nombre="borrarMovimientoEfectivo"
      abierto={true}
      titulo={t("arqueo.borrarMovimiento")}
      mensaje={t("arqueo.confirmarBorrarMovimiento")}
      onCerrar={cancelar}
      onAceptar={borrar}
    />
  );
};
