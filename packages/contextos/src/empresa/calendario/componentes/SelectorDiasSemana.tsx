import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { useId } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { claveDiaSemana, diasSemana } from "../dominio.js";
import "./SelectorDiasSemana.css";

/**
 * Casillas L-D de los días laborables de la semana. `valor` son los propios (null = hereda);
 * `efectivos` los que valen si hereda, que se muestran atenuados. Sin ninguna marcada, hereda.
 * `onAlternar` recibe el día pulsado (ver alternarDiaSemana en dominio.ts).
 */
export const SelectorDiasSemana = ({
    valor,
    efectivos,
    deshabilitado = false,
    onAlternar,
}: {
    valor: number[] | null;
    efectivos: number[];
    deshabilitado?: boolean;
    onAlternar: (dia: number) => void;
}) => {
    const t = useTEmpresa();
    const idEtiqueta = useId();
    const idAyuda = useId();
    const heredado = valor === null;
    const mostrados = valor ?? efectivos;

    return (
        <div className={`SelectorDiasSemana${heredado ? " heredado" : ""}`}>
            <span className="etiqueta" id={idEtiqueta}>{t("calendario.diasLaborables")}</span>
            <div className="dias" role="group" aria-labelledby={idEtiqueta} aria-describedby={idAyuda}>
                {diasSemana.map((dia) => (
                    <QCheckbox
                        key={dia}
                        nombre={`dia_semana_${dia}`}
                        label={t(`calendario.diasSemana.${claveDiaSemana[dia]}`)}
                        valor={mostrados.includes(dia)}
                        deshabilitado={deshabilitado}
                        onChange={() => onAlternar(dia)}
                    />
                ))}
            </div>
            <span className="ayuda" id={idAyuda}>
                {heredado ? t("calendario.diasHeredados") : t("calendario.diasPropios")}
            </span>
        </div>
    );
};
