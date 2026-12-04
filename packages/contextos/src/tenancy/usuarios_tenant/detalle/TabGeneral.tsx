import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { FormModelo } from "@olula/lib/dominio.js";
import { ClienteTenant } from "../../comun/componentes/clienteTenant.js";
import { useTTenancy } from "#/tenancy/i18n/index.ts";

interface TabGeneralProps {
    form: FormModelo;
    publicar: EmitirEvento;
}

export const TabGeneral = ({ form }: TabGeneralProps) => {
    const t = useTTenancy();
    const { uiProps } = form;

    const clienteIdProps = uiProps("clienteId");

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("usuario.id")} {...uiProps("id")} deshabilitado />
                <QInput label={t("usuario.nombre")} {...uiProps("nombre")} />
                <QInput label={t("usuario.email")} {...uiProps("email")} tipo="email" />
                <ClienteTenant
                    valor={clienteIdProps.valor as string}
                    onChange={(opcion) =>
                        (clienteIdProps.onChange as (v: string) => void)(opcion?.valor ?? "")
                    }
                />
                <QCheckbox label={t("usuario.activo")} {...uiProps("activo")} />
            </quimera-formulario>
        </div>
    );
};
