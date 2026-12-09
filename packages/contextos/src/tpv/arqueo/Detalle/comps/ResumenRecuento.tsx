import { formatearMoneda } from "@olula/lib/dominio.ts";
import { ArqueoTpv } from "../../diseño.ts";
import "./ResumenRecuento.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

interface ResumenRecuentoProps {
  arqueo: ArqueoTpv;
  // publicar: EmitirEvento,
}

export const ResumenRecuento = ({
  arqueo,
  // publicar,
}: ResumenRecuentoProps) => {

  const t = useTTpv();
  const efectivo = arqueo.recuentoEfectivo;
  const tarjeta = arqueo.recuentoTarjeta;
  const vales = arqueo.recuentoVales;
  const divisa = 'EUR';

  return (
    <div className="resumen-recuento">
      <h3>{t("arqueo.resumenRecuento")}</h3><br></br>
      
      <div className="resumen-recuento-item">
        <label>{t("comun.efectivoDosPuntos")}</label>
        <span>{formatearMoneda(efectivo, divisa)}</span>
      </div>

      <div className="resumen-recuento-item">
        <label>{t("comun.tarjetaDosPuntos")}</label>
        <span>{formatearMoneda(tarjeta, divisa)}</span>
      </div>

      <div className="resumen-recuento-item">
        <label>{t("comun.valeDosPuntos")}</label>
        <span>{formatearMoneda(vales, divisa)}</span>
      </div>
      
    </div>
  );
};
