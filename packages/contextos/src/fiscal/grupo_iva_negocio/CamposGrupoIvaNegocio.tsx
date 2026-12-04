import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { ReactNode } from "react";
import { FilaFormulario } from "#/contabilidad/comun/componentes/FilaFormulario.tsx";
import { CampoCatalogoSii } from "../comun/CampoCatalogoSii.tsx";
import { UiProps } from "../comun/maestro/diseño.ts";
import FISCAL_Urls from "../comun/urls.ts";
import { useOpciones } from "../comun/useOpciones.ts";
import { useTFiscal } from "#/fiscal/i18n/index.ts";
import { REGIMENES_IVA } from "./regimenes.ts";

const urls = new FISCAL_Urls();

/** Formulario veri_gruposcontivaneg.ui: grupo, modelos, SII, Veri*Factu y
 * comportamiento del IVA. El Código lo pone aquí, en la fila de la descripción
 * (`codigoEnCampos`). */
export const CamposGrupoIvaNegocio = ({ uiProps, codigo }: { uiProps: UiProps; codigo?: ReactNode }) => {
    const t = useTFiscal();
    const regimenes = useOpciones(urls.REGIMEN_IVA_VERIFACTU);
    const causas = useOpciones(urls.CAUSA_EXENCION_IVA);
    const descripcion = <QInput label={t("grupo_iva_negocio.descripcion")} {...uiProps("descripcion")} />;
    return (
        <>
            {codigo ? <FilaFormulario columnas="1fr 3fr">{codigo}{descripcion}</FilaFormulario> : descripcion}
            <h3>{t("grupo_iva_negocio.modelos")}</h3>
            <QCheckbox label={t("grupo_iva_negocio.asociarAModelo349")} {...uiProps("modelo349")} />
            <h3>{t("grupo_iva_negocio.sii")}</h3>
            <FilaFormulario>
                <CampoCatalogoSii catalogo="clavesEmitidas" label={t("grupo_iva_negocio.regEspecialEmitidas")}
                    {...uiProps("siiClaveOperacionEmitidas")} />
                <CampoCatalogoSii catalogo="clavesRecibidas" label={t("grupo_iva_negocio.regEspecialRecibidas")}
                    {...uiProps("siiClaveOperacionRecibidas")} />
            </FilaFormulario>
            <FilaFormulario>
                <CampoCatalogoSii catalogo="tiposOperacion" label={t("grupo_iva_negocio.operacionSujetaTipo")}
                    {...uiProps("siiTipoNoExentaEmitidas")} />
                <CampoCatalogoSii catalogo="tiposOperacion" label={t("grupo_iva_negocio.operacionSujetaExentaCausa")}
                    {...uiProps("siiCausaExentaEmitidas")} />
            </FilaFormulario>
            <h3>{t("grupo_iva_negocio.veriFactu")}</h3>
            <FilaFormulario>
                <QSelect label={t("grupo_iva_negocio.regimenIvaLargo")} opciones={REGIMENES_IVA} {...uiProps("regimenIva")} />
                <QSelect label={t("grupo_iva_negocio.regimenIvaVerifactu")} opciones={regimenes}
                    {...uiProps("regimenIvaVerifactu")} />
            </FilaFormulario>
            <QSelect label={t("grupo_iva_negocio.causaExencionIvaVerifactu")} opciones={causas}
                {...uiProps("causaExencionIvaVerifactu")} />
            <h3>{t("grupo_iva_negocio.iva")}</h3>
            <FilaFormulario>
                <QCheckbox label={t("grupo_iva_negocio.inversionSujetoPasivo")} {...uiProps("isp")} />
                <QCheckbox label={t("grupo_iva_negocio.sinIva")} {...uiProps("sinIva")} />
                <QCheckbox label={t("grupo_iva_negocio.aplicarRecargoEq")} {...uiProps("aplicarRecargo")} />
                <QCheckbox label={t("grupo_iva_negocio.exenta")} {...uiProps("siiExentaIva")} />
            </FilaFormulario>
            <FilaFormulario>
                <QCheckbox label={t("grupo_iva_negocio.servicios")} {...uiProps("siiServicios")} />
                <QCheckbox label={t("grupo_iva_negocio.ventasADistancia")} {...uiProps("ventasADistancia")} />
                <QCheckbox label={t("grupo_iva_negocio.agrario")} {...uiProps("agrario")} />
                <QCheckbox label={t("grupo_iva_negocio.recc")} {...uiProps("criterioCaja")} />
            </FilaFormulario>
        </>
    );
};
