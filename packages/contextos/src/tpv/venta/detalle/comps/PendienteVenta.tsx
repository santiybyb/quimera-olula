import { QBoton } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { formatearMoneda } from "@olula/lib/dominio.ts";
import { FactoryObj } from "@olula/lib/factory_ctx.tsx";
import { pasarelaPagoActiva } from "#/tesoreria/cobro_online/dominio.ts";
import { VentaTpv } from "../../diseño.ts";
import "./PendienteVenta.css";
import { useTTpv } from "#/tpv/i18n/index.ts";

interface PendienteVentaProps {
  venta: VentaTpv;
  publicar: EmitirEvento,
}

export const PendienteVenta = ({
  venta,
  publicar,
}: PendienteVentaProps) => {
  const t = useTTpv();

  const total = venta.total;
  const pagado = venta.pagado;
  const divisa = venta.divisa_id || "EUR";

  const pendiente = total - pagado;
  const pagoConQr = (FactoryObj.app.TPV?.venta_pagoConQr as boolean | undefined) ?? true;

  return (
    <div className="pendientes-venta">
      
      <div className="botones maestro-botones ">

        {pendiente < 0 && (
          <QBoton onClick={() => publicar("emision_de_vale_solicitada", venta)}>
            {t("venta.emitirVale")}
          </QBoton>
        )}

        {/* {pendiente > 0 && (
          <> */}
            <QBoton onClick={() => publicar("pago_efectivo_solicitado")}>
              {t("venta.pEfectivo")}
            </QBoton>

            <QBoton onClick={() => publicar("pago_tarjeta_solicitado")}>
              {t("venta.pTarjeta")}
            </QBoton>

            <QBoton onClick={() => publicar("pago_vale_solicitado")}>
              {t("venta.pVale")}
            </QBoton>

            {/* Cobro con QR (Stripe): solo para cobrar, no para devolver. */}
            {pagoConQr && pasarelaPagoActiva() && pendiente > 0 && (
              <QBoton onClick={() => publicar("pago_qr_solicitado")}>
                {t("venta.pQr")}
              </QBoton>
            )}
          {/* </> */}
        {/* )} */}

      </div>
      <div className="pendientes-venta-item">
        <label>{t("venta.totalDosPuntos")}</label>
        <span>{formatearMoneda(total, divisa)}</span>
      </div>

      <div className="pendientes-venta-item">
        <label>{t("venta.pagado")}</label>
        <span>{formatearMoneda(pagado, divisa)}</span>
      </div>

      <div className="pendientes-venta-item">
        <label>{t("venta.pendiente")}</label>
        <span>{formatearMoneda(total - pagado, divisa)}</span>
      </div>
      
    </div>
  );
};
