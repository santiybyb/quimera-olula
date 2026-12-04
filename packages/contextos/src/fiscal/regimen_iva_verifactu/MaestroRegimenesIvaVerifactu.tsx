import { configCodigoDescripcion } from "../comun/codigo_descripcion.ts";
import { MaestroFiscal } from "../comun/maestro/MaestroFiscal.tsx";
import FISCAL_Urls from "../comun/urls.ts";
import { tFiscal } from "#/fiscal/i18n/index.ts";

const config = configCodigoDescripcion({
    get titulo() { return tFiscal("regimen_iva_verifactu.titulo"); },
    get nombre() { return tFiscal("regimen_iva_verifactu.nombre"); },
    url: new FISCAL_Urls().REGIMEN_IVA_VERIFACTU,
    regla: "comun.regimen_iva_verifactu",
});

/** Fiscalidad > Regímenes IVA Veri*Factu (veri_regimenesiva). */
export const MaestroRegimenesIvaVerifactu = () => <MaestroFiscal config={config} />;
