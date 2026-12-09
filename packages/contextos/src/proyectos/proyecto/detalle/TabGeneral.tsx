import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import { EstadoProyecto, getDescripcionEstado } from "../diseño.js";
import "./TabGeneral.css";
import { useTProyectos } from "#/proyectos/i18n/index.ts";

const opcionesEstado: EstadoProyecto[] = ['ABIERTO', 'EN_CURSO', 'SUSPENDIDO', 'CERRADO', 'CANCELADO'];

interface TabGeneralProps {
    form: FormModelo;
}

export const TabGeneral = ({ form }: TabGeneralProps) => {
    const t = useTProyectos();
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("proyecto.nombre")} {...uiProps("nombre")} />
                <QSelect
                    label={t("proyecto.estado")}
                    {...uiProps("estado")}
                    opciones={opcionesEstado.map((e) => ({
                        valor: e,
                        descripcion: getDescripcionEstado(e),
                    }))}
                />
                <QInput label={t("proyecto.fechaInicio")} {...uiProps("fechaInicio")} deshabilitado={true} />
                <QInput label={t("proyecto.fechaFin")} {...uiProps("fechaFin")} />
            </quimera-formulario>
        </div>
    );
};
