import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { FormModelo } from "@olula/lib/dominio.js";
import { useTTenancy } from "#/tenancy/i18n/index.ts";

interface TabGeneralProps {
    form: FormModelo;
    publicar: EmitirEvento;
}

export const TabGeneral = ({ form }: TabGeneralProps) => {
    const t = useTTenancy();
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("cliente.id")} {...uiProps("id")} deshabilitado />
                <QInput label={t("cliente.nombre")} {...uiProps("nombre")} />
                <QInput label={t("cliente.cadenaConexionCifrada")} {...uiProps("cadenaConexionCifrada")} deshabilitado />
                <QCheckbox label={t("cliente.activo")} {...uiProps("activo")} />
            </quimera-formulario>
        </div>
    );
};
