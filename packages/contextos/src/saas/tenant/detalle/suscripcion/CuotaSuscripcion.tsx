import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { formatearImporte } from "../../../comun/dominio.js";
import { Cuota, LineaCuota } from "../../suscripcion/diseño.js";
import { etiquetaPeriodicidad } from "../../suscripcion/dominio.js";
import { tSaas, useTSaas } from "../../../i18n/index.ts";

const metaTablaCuota = (): MetaTabla<LineaCuota> => [
    { id: "concepto", cabecera: tSaas("suscripcion.concepto") },
    { id: "cantidad", cabecera: tSaas("suscripcion.cantidad"), tipo: "numero" },
    { id: "precioUnitario", cabecera: tSaas("suscripcion.precioUnitario"), render: (l) => formatearImporte(l.precioUnitario) },
    { id: "importe", cabecera: tSaas("suscripcion.importe"), render: (l) => formatearImporte(l.importe) },
];

/** Líneas de una cuota con base, descuento y total (importes como los da la API, con formato de moneda). */
export const CuotaSuscripcion = ({ titulo, cuota }: { titulo: string; cuota: Cuota }) => {
    const t = useTSaas();
    return (
    <div className="CuotaSuscripcion">
        <h4>{t("suscripcion.tituloCuota", { titulo, periodicidad: etiquetaPeriodicidad[cuota.periodicidad] })}</h4>
        <QTabla<LineaCuota>
            metaTabla={metaTablaCuota()}
            datos={cuota.lineas}
            totalEntidades={cuota.lineas.length}
            cargando={false}
            orden={[]}
        />
        <dl className="totales-cuota">
            <dt>{t("suscripcion.base")}</dt><dd>{formatearImporte(cuota.base)}</dd>
            <dt>{t("suscripcion.descuentoCorto")}</dt><dd>{formatearImporte(cuota.descuento)}</dd>
            <dt>{t("suscripcion.totalSinIva")}</dt><dd><strong>{formatearImporte(cuota.total)}</strong></dd>
        </dl>
    </div>
    );
};
