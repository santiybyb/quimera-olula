import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { HookModelo } from "@olula/lib/useModelo.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { Turno } from "../diseño.js";
import { horasSemana } from "../dominio.js";
import "./TabGeneral.css";

interface TabGeneralProps {
    form: HookModelo<Turno>;
}

export const TabGeneral = ({ form }: TabGeneralProps) => {

    const t = useTEmpresa();
    const { uiProps, modelo } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("turno.descripcion")} {...uiProps("descripcion")} />
                {/* La empresa no se cambia: solo lectura */}
                <SelectorEmpresa
                    label={t("turno.empresa")}
                    nombre="empresaId"
                    valor={modelo.empresaId}
                    textoVacio={t("turno.compartido")}
                    soloLectura
                />
                <QInput
                    label={t("turno.horasSemana")}
                    nombre="horasSemana"
                    valor={horasSemana(modelo.minutosSemana)}
                    soloLectura
                />
            </quimera-formulario>
        </div>
    );
};
