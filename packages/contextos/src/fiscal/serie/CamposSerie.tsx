import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { ejercicioActual } from "#/contabilidad/asiento/dominio.ts";
import { CampoCuenta, CampoSubcuenta } from "#/contabilidad/comun/componentes/CampoCodigoContable.tsx";
import { FilaFormulario } from "#/contabilidad/comun/componentes/FilaFormulario.tsx";
import { PropsCampos } from "../comun/maestro/diseño.ts";
import { Serie } from "./diseño.ts";
import { useTFiscal } from "#/fiscal/i18n/index.ts";

const informado = (valor: unknown) => typeof valor === "string" && valor.trim() !== "";

/** Formulario de series.ui: Impuestos, Contabilidad y Veri*Factu.
 * Cuenta y subcuenta de ventas se buscan en el ejercicio actual
 * (series.qs::init filtra por flfactppal.ejercicioActual) y, como en
 * series.qs::controlCtaSubcta, informar una deshabilita la otra. */
export const CamposSerie = ({ uiProps }: PropsCampos<Serie>) => {
    const t = useTFiscal();
    const ejercicioId = ejercicioActual();
    const cuenta = uiProps("codigoCuenta");
    const subcuenta = uiProps("codigoSubcuenta");
    return (
        <>
            <QInput label={t("serie.descripcion")} {...uiProps("descripcion")} />
            <h3>{t("serie.impuestos")}</h3>
            <FilaFormulario>
                <QInput label={t("serie.pctIrpfLargo")} {...uiProps("irpf")} />
                <QCheckbox label={t("serie.sinIva")} {...uiProps("sinIva")} />
            </FilaFormulario>
            <h3>{t("serie.contabilidad")}</h3>
            <CampoCuenta label={t("serie.cuentaDeVentas")} ejercicioId={ejercicioId} {...cuenta}
                deshabilitado={informado(subcuenta.valor)} />
            <CampoSubcuenta label={t("serie.subcuentaDeVentas")} ejercicioId={ejercicioId} {...subcuenta}
                deshabilitado={informado(cuenta.valor)} />
            <h3>{t("serie.veriFactu")}</h3>
            <FilaFormulario>
                <QCheckbox label={t("serie.rectificativa")} {...uiProps("rectificativa")} />
                <QCheckbox label={t("serie.simplificada")} {...uiProps("simplificada")} />
            </FilaFormulario>
        </>
    );
};
