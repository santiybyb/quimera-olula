import {
  desgloseLineaVenta,
  fiscalidadLineaVenta,
  type LineaVentaTarjeta,
} from "./linea_venta_texto.ts";
import "./DetalleLineaExpandido.css";
import { useTVentas } from "#/ventas/i18n/index.ts";

export const DetalleLineaExpandido = ({
  linea,
  divisa,
}: {
  linea: LineaVentaTarjeta;
  divisa?: string;
}) => {
  const t = useTVentas();
  const desglose = desgloseLineaVenta(linea, divisa);
  const fiscalidad = fiscalidadLineaVenta(linea, divisa);

  return (
    <div className="DetalleLineaExpandido">
      <div className="detalle-linea-campo">
        <span className="detalle-linea-etiqueta">{t("comun.desglose")}</span>
        <span>{desglose}</span>
      </div>
      <div className="detalle-linea-campo">
        <span className="detalle-linea-etiqueta">{t("comun.impuestosYComision")}</span>
        <span>{fiscalidad || "—"}</span>
      </div>
    </div>
  );
};
