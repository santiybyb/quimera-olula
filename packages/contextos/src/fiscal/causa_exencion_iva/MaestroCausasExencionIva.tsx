import { configCodigoDescripcion } from "../comun/codigo_descripcion.ts";
import { MaestroFiscal } from "../comun/maestro/MaestroFiscal.tsx";
import FISCAL_Urls from "../comun/urls.ts";
import { tFiscal } from "#/fiscal/i18n/index.ts";

const config = configCodigoDescripcion({
    get titulo() { return tFiscal("causa_exencion_iva.titulo"); },
    get nombre() { return tFiscal("causa_exencion_iva.nombre"); },
    url: new FISCAL_Urls().CAUSA_EXENCION_IVA,
    regla: "comun.causa_exencion_iva",
});

/** Fiscalidad > Causas exención IVA Veri*Factu (veri_causasexencioniva). */
export const MaestroCausasExencionIva = () => <MaestroFiscal config={config} />;
