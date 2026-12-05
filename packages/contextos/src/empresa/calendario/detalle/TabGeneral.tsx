import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { HookModelo } from "@olula/lib/useModelo.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { SelectorEmpresa } from "../../comun/componentes/SelectorEmpresa.js";
import { SelectorCalendario } from "../componentes/SelectorCalendario.js";
import { SelectorDiasSemana } from "../componentes/SelectorDiasSemana.js";
import { CabeceraCalendario, CalendarioConDias } from "../diseño.js";
import { alternarDiaSemana, ambitosCalendario } from "../dominio.js";
import "./TabGeneral.css";

/**
 * Cabecera editable con auto-guardado. Los días laborables de la semana se guardan al
 * pulsar una casilla ("dias_semana_cambiados"); si no hay propios se ven los heredados.
 */
export const TabGeneral = ({
    form,
    calendario,
    publicar,
}: {
    form: HookModelo<CabeceraCalendario>;
    calendario: CalendarioConDias;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const { uiProps } = form;

    return (
        <div className="TabGeneral">
            <quimera-formulario>
                <QInput label={t("calendario.descripcion")} {...uiProps("descripcion")} />
                <QSelect
                    label={t("calendario.ambito")}
                    {...uiProps("ambito")}
                    opciones={ambitosCalendario.map((a) => ({
                        valor: a,
                        descripcion: t(`calendario.ambitos.${a}`),
                    }))}
                />
                <SelectorCalendario
                    label={t("calendario.padre")}
                    excluirId={calendario.id}
                    {...uiProps("padreId", "padreDescripcion")}
                />
                {/* La empresa no se cambia: solo lectura (mismo patrón que turno y centro) */}
                <SelectorEmpresa
                    label={t("calendario.empresa")}
                    nombre="empresaId"
                    valor={calendario.empresaId}
                    textoVacio={t("calendario.compartido")}
                    soloLectura
                />
                <SelectorDiasSemana
                    valor={calendario.diasSemanaLaborables}
                    efectivos={calendario.diasSemanaLaborablesEfectivos}
                    onAlternar={(dia) =>
                        publicar(
                            "dias_semana_cambiados",
                            alternarDiaSemana(
                                calendario.diasSemanaLaborables,
                                calendario.diasSemanaLaborablesEfectivos,
                                dia,
                            ),
                        )
                    }
                />
            </quimera-formulario>
        </div>
    );
};
