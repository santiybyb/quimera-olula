import { formatearMoneda } from "@olula/lib/dominio.ts";
import { ArqueoTpv } from "../../diseño.ts";
import "./TotalesArqueo.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

interface TotalesArqueoProps {
  arqueo: ArqueoTpv;
  // publicar: EmitirEvento,
}

export const TotalesArqueo = ({
  arqueo,
  // publicar,
}: TotalesArqueoProps) => {

  const t = useTTpv();
  const efectivo = arqueo.pagosEfectivo;
  const tarjeta = arqueo.pagosTarjeta;
  const vales = arqueo.pagosVale;
  const divisa = 'EUR';

  return (
    <div className="totales-arqueo">

      <h3>{t("arqueo.totalPagos")}</h3>
      
      <div className="totales-arqueo-item">
        <label>{t("comun.efectivoDosPuntos")}</label>
        <span>{formatearMoneda(efectivo, divisa)}</span>
      </div>

      <div className="totales-arqueo-item">
        <label>{t("comun.tarjetaDosPuntos")}</label>
        <span>{formatearMoneda(tarjeta, divisa)}</span>
      </div>

      <div className="totales-arqueo-item">
        <label>{t("comun.valeDosPuntos")}</label>
        <span>{formatearMoneda(vales, divisa)}</span>
      </div>
      
    </div>
  );
};
