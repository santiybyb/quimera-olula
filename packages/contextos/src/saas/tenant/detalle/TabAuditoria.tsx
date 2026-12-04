import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { AccesoSoporte } from "../diseño.js";
import { tSaas, useTSaas } from "../../i18n/index.ts";

const metaTablaAcceso = (): MetaTabla<AccesoSoporte> => [
    { id: "fecha", cabecera: tSaas("tenant.fecha"), tipo: "fechahora" },
    { id: "usuarioId", cabecera: tSaas("tenant.usuario") },
    { id: "accion", cabecera: tSaas("tenant.accion") },
    { id: "detalle", cabecera: tSaas("tenant.detalle") },
];

export const TabAuditoria = ({ accesos }: { accesos: AccesoSoporte[] }) => {
    useTSaas(); // vuelve a pintar las cabeceras al cambiar de idioma
    return (
    <div className="TabAuditoria">
        <QTabla<AccesoSoporte>
            metaTabla={metaTablaAcceso()}
            datos={accesos}
            totalEntidades={accesos.length}
            cargando={false}
            orden={[]}
        />
    </div>
    );
};
