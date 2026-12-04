import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import "./TabGeneral.css";
import { useTSaas } from "../../i18n/index.ts";

export const TabGeneral = ({ form }: { form: FormModelo }) => {
    const t = useTSaas();
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("comun.identificador")} {...uiProps("id")} deshabilitado />
                <QInput label={t("comun.nombre")} {...uiProps("nombre")} />
                <QInput label={t("tenant.nif")} {...uiProps("nif")} />
                <QInput label={t("tenant.emailContacto")} {...uiProps("emailContacto")} />
                <QInput label={t("tenant.estado")} {...uiProps("estado")} deshabilitado />
                <QInput label={t("tenant.baseDatos")} {...uiProps("nombreBd")} deshabilitado />
                <QInput label={t("tenant.versionEsquema")} {...uiProps("versionEsquema")} deshabilitado />
                <QInput label={t("tenant.fechaAlta")} {...uiProps("fechaAlta")} deshabilitado />
            </quimera-formulario>
        </div>
    );
};
