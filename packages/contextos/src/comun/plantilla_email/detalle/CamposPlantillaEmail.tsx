import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { FormModelo } from "@olula/lib/dominio.js";
import { tComun } from "../../i18n/index.ts";
import { ALIAS_PLANTILLA_EMAIL, opcionesDocumentoPlantillaEmail } from "../dominio.ts";
import "./CamposPlantillaEmail.css";

type UiProps = FormModelo["uiProps"];

/** Alias que admite la plantilla, con lo que se pone en su lugar. */
const AyudaAlias = () => (
    <div className="ayuda-plantilla-email">
        <p>{tComun("plantillaEmail.ayuda.titulo")}</p>
        <ul>
            {Object.entries(ALIAS_PLANTILLA_EMAIL).map(([alias, clave]) => (
                <li key={alias}>
                    <code>{alias}</code> {tComun(`plantillaEmail.ayuda.alias.${clave}`)}
                </li>
            ))}
        </ul>
        <p>{tComun("plantillaEmail.ayuda.variasFacturas")}</p>
    </div>
);

/** Campos de Eneboo `plantillasemail.ui`. */
export const CamposPlantillaEmail = ({ uiProps }: { uiProps: UiProps }) => (
    <>
        <QInput label={tComun("plantillaEmail.nombre")} {...uiProps("nombre")} />
        <QSelect
            label={tComun("plantillaEmail.documento")}
            opciones={opcionesDocumentoPlantillaEmail()}
            {...uiProps("documento")}
        />
        <QInput label={tComun("plantillaEmail.asunto")} {...uiProps("asunto")} />
        <QTextArea label={tComun("plantillaEmail.cuerpo")} rows={14} {...uiProps("cuerpo")} />
        <AyudaAlias />
    </>
);
