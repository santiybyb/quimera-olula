import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { formatearMoneda } from "@olula/lib/dominio.ts";
import { useForm } from "@olula/lib/useForm.ts";
import { useCallback } from "react";
import { ReciboCompra } from "../diseño.ts";
import { useTTesoreria } from "../../i18n/index.ts";
import { cuantosRecibos } from "../../comun/recibo.ts";

const divisaDe = (recibos: ReciboCompra[]): string => recibos[0]?.divisaId || "EUR";

const lineas = (recibos: ReciboCompra[]): string[] =>
  recibos.map(
    (recibo) =>
      `· ${recibo.codigo} — ${recibo.nombreProveedor} — ${formatearMoneda(
        recibo.importe,
        recibo.divisaId || "EUR"
      )}`
  );

export const AgruparRecibosCompra = ({
  recibos,
  publicar,
}: {
  recibos: ReciboCompra[];
  publicar: EmitirEvento;
}) => {
  const t = useTTesoreria();
  const agrupar_ = useCallback(
    async () => publicar("agrupado_confirmado"),
    [publicar]
  );

  const cancelar_ = useCallback(
    () => publicar("agrupado_cancelado"),
    [publicar]
  );

  const [agrupar, cancelar] = useForm(agrupar_, cancelar_);

  const total = recibos.reduce((suma, recibo) => suma + recibo.importe, 0);
  const cuantos = cuantosRecibos(recibos.length);

  const cabecera = t("recibo_compra.seCrearaUnReciboDeGrupo", {
    total: formatearMoneda(total, divisaDe(recibos)),
    cuantos,
  });

  return (
    <QModalConfirmacion
      nombre="agruparRecibosCompra"
      abierto={true}
      titulo={t("recibo_compra.agruparRecibos")}
      mensaje={[cabecera, "", ...lineas(recibos)].join("\n")}
      onCerrar={cancelar}
      onAceptar={agrupar}
      labelAceptar={t("recibo_compra.agrupar")}
    />
  );
};
