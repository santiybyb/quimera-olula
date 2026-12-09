import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { formatearImporte } from "../../../comun/dominio.js";
import { FacturaSuscripcion } from "../../suscripcion/diseño.js";
import { facturaPendiente, etiquetaEstadoFactura, varianteEstadoFactura } from "../../suscripcion/dominio.js";
import { tSaas, useTSaas } from "../../../i18n/index.ts";

const getMetaTabla = (publicar: EmitirEvento): MetaTabla<FacturaSuscripcion> => [
    { id: "concepto", cabecera: tSaas("suscripcion.concepto") },
    { id: "periodoDesde", cabecera: tSaas("suscripcion.desde"), tipo: "fecha" },
    { id: "periodoHasta", cabecera: tSaas("suscripcion.hasta"), tipo: "fecha" },
    { id: "total", cabecera: tSaas("suscripcion.total"), render: (f) => formatearImporte(f.total) },
    {
        id: "estado",
        cabecera: tSaas("suscripcion.estado"),
        render: (f) => <QEtiqueta variante={varianteEstadoFactura(f.estado)}>{etiquetaEstadoFactura(f.estado)}</QEtiqueta>,
    },
    {
        id: "acciones",
        cabecera: "",
        render: (f) => facturaPendiente(f) ? (
            <>
                <QBoton tamaño="pequeño" variante="borde"
                    onClick={() => publicar("estado_factura_solicitado", { id: f.id, estado: "pagada" })}>
                    {tSaas("suscripcion.marcarPagada")}
                </QBoton>
                <QBoton tamaño="pequeño" variante="borde" destructivo
                    onClick={() => publicar("estado_factura_solicitado", { id: f.id, estado: "devuelta" })}>
                    {tSaas("suscripcion.devuelta")}
                </QBoton>
            </>
        ) : (f.error ?? ""),
    },
];

export const FacturasSuscripcion = ({
    facturas,
    publicar,
}: {
    facturas: FacturaSuscripcion[];
    publicar: EmitirEvento;
}) => {
    const t = useTSaas();
    return (
    <div className="FacturasSuscripcion">
        <h4>{t("suscripcion.facturas")}</h4>
        {facturas.length === 0
            ? <p>{t("suscripcion.sinFacturas")}</p>
            : (
                <QTabla<FacturaSuscripcion>
                    metaTabla={getMetaTabla(publicar)}
                    datos={facturas}
                    totalEntidades={facturas.length}
                    cargando={false}
                    orden={[]}
                />
            )}
    </div>
    );
};
