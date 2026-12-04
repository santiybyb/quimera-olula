import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import { Modelo347 } from "../diseño.ts";
import { opcionesOrigen } from "../dominio.ts";
import { useTContabilidad } from "../../i18n/index.ts";

/** Datos del declarante, criterios del cálculo y totales (Eneboo co_modelo347.ui). */
export const TabGeneral = ({ form, modelo }: { form: FormModelo; modelo: Modelo347 }) => {
    const t = useTContabilidad();
    const { uiProps } = form;
    const soloLectura = (label: string, nombre: string, valor: string | number) => (
        <QInput label={label} nombre={nombre} valor={String(valor)} soloLectura />
    );

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                {soloLectura(t("modelo_347.anio"), "anio", modelo.anio)}
                {soloLectura(t("modelo_347.ejercicio"), "ejercicioId", modelo.ejercicioId)}
                <QInput label={t("modelo_347.nifDeclarante")} {...uiProps("nif")} />
                <QInput label={t("modelo_347.razonSocial")} {...uiProps("nombre")} />
                <QInput label={t("modelo_347.telefono")} {...uiProps("telefono")} />
                <QInput label={t("modelo_347.contacto")} {...uiProps("contacto")} />
                <QInput label={t("modelo_347.justificante")} {...uiProps("justificante")} />
                <QCheckbox label={t("modelo_347.complementaria")} {...uiProps("complementaria")} />
                <QCheckbox label={t("modelo_347.sustitutiva")} {...uiProps("sustitutiva")} />
                <QInput label={t("modelo_347.justificanteAnterior")} {...uiProps("justificanteAnterior")} />
                <QSelect label={t("modelo_347.origen")} opciones={opcionesOrigen} {...uiProps("origen")} />
                <QInput label={t("modelo_347.serie")} {...uiProps("serieId")} />
                <QInput label={t("modelo_347.importeMinimo")} {...uiProps("importeMinimo")} />
                <QInput label={t("modelo_347.importeMinimoCobros")} {...uiProps("importeMinimoCobros")} />
                <QInput label={t("modelo_347.importeMinimoEfectivo")} {...uiProps("importeMinimoEfectivo")} />
                {soloLectura(t("modelo_347.declarados"), "totalEntidades", modelo.totalEntidades)}
                {soloLectura(t("modelo_347.importeTotal"), "importeTotal", modelo.importeTotal.toFixed(2))}
                {soloLectura(t("modelo_347.inmuebles"), "totalInmuebles", modelo.totalInmuebles)}
                {soloLectura(t("modelo_347.importeArrendamientos"), "totalArrendamiento", modelo.totalArrendamiento.toFixed(2))}
            </quimera-formulario>
        </div>
    );
};
