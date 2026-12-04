import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { Tab, Tabs } from "@olula/componentes/detalle/tabs/Tabs.tsx";
import { ejercicioActual } from "#/contabilidad/asiento/dominio.ts";
import { CampoSubcuenta } from "#/contabilidad/comun/componentes/CampoCodigoContable.tsx";
import { FilaFormulario } from "#/contabilidad/comun/componentes/FilaFormulario.tsx";
import { UiProps } from "../comun/maestro/diseño.ts";
import { SUBCUENTAS_COMPRAS, SUBCUENTAS_VENTAS, TIPOS_BIENES, textoTipoBienes } from "./subcuentas.ts";
import { useTFiscal } from "#/fiscal/i18n/index.ts";

const opcionesTipoBienes = () => TIPOS_BIENES.map((tipo) => ({ valor: tipo, descripcion: textoTipoBienes(tipo) }));

const Subcuentas = ({ uiProps, lista, ejercicioId }: {
    uiProps: UiProps;
    lista: typeof SUBCUENTAS_COMPRAS;
    ejercicioId: string;
}) => (
    <quimera-formulario>
        {lista.map(({ sufijo, etiqueta }) => (
            <CampoSubcuenta key={sufijo} label={etiqueta} ejercicioId={ejercicioId}
                {...uiProps(`sc_${sufijo}`)} />
        ))}
    </quimera-formulario>
);

/** Formulario de impuestos.ui: porcentajes, tipo de bienes y las subcuentas
 * en las pestañas «Contabilidad Compras» y «Contabilidad Ventas» (tbwContabilidad).
 * Las subcuentas son del ejercicio actual (el mismo con el que se guardan). */
export const CamposImpuesto = ({ uiProps }: { uiProps: UiProps }) => {
    const t = useTFiscal();
    const ejercicioId = ejercicioActual();
    return (
        <>
            <QInput label={t("impuesto.descripcion")} {...uiProps("descripcion")} />
            <FilaFormulario>
                <QInput label={t("impuesto.pctIvaLargo")} {...uiProps("iva")} />
                <QInput label={t("impuesto.pctRecEquivalencia")} {...uiProps("recargo")} />
                <QSelect label={t("impuesto.tipoDeBienes")} opciones={opcionesTipoBienes()} {...uiProps("tipoBienes")} />
            </FilaFormulario>
            <div className="CamposImpuesto-contabilidad">
                <Tabs children={[
                    <Tab key="compras" label={t("impuesto.contabilidadCompras")}>
                        <Subcuentas uiProps={uiProps} lista={SUBCUENTAS_COMPRAS} ejercicioId={ejercicioId} />
                    </Tab>,
                    <Tab key="ventas" label={t("impuesto.contabilidadVentas")}>
                        <Subcuentas uiProps={uiProps} lista={SUBCUENTAS_VENTAS} ejercicioId={ejercicioId} />
                    </Tab>,
                ]} />
            </div>
        </>
    );
};
