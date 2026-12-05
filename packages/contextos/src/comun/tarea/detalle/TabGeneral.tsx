import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import { useTComun } from "../../i18n/index.ts";
import { prioridadesTarea } from "../dominio.js";
import { CamposPeriodoTarea } from "../periodo/CamposPeriodoTarea.tsx";
import "./TabGeneral.css";

/** Formulario de la tarea. El posicionado de los campos va en TabGeneral.css. */
export const TabGeneral = ({ form }: { form: FormModelo }) => {

    const t = useTComun();
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("tarea.titulo")} {...uiProps("titulo")} />
                <QSelect
                    label={t("tarea.prioridad")}
                    {...uiProps("prioridad")}
                    opciones={prioridadesTarea.map((p) => ({
                        valor: p,
                        descripcion: t(`tarea.prioridades.${p}`),
                    }))}
                />
                <CamposPeriodoTarea form={form} />
                <QTextArea label={t("tarea.descripcion")} {...uiProps("descripcion")} />
            </quimera-formulario>
        </div>
    );
};
