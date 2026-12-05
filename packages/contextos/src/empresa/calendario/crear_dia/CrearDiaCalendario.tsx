import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { SelectorTurnoCalendario } from "../componentes/SelectorTurnoCalendario.js";
import { CalendarioConDias, NuevoDiaCalendario } from "../diseño.js";
import { metaNuevoDiaCalendario, tiposDiaCalendario } from "../dominio.js";
import { postDiaCalendario } from "../infraestructura.js";
import "./CrearDiaCalendario.css";

/**
 * Modal de alta de un día propio del calendario (también el que anula uno heredado).
 * `inicial` es estable (lo guarda el contexto del detalle al pedir el alta), como exige
 * useModelo. Emite "dia_creado" con la fecha o "alta_de_dia_cancelada".
 */
export const CrearDiaCalendario = ({
    calendario,
    inicial,
    publicar,
}: {
    calendario: CalendarioConDias;
    inicial: NuevoDiaCalendario;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();

    const { modelo, uiProps, valido } = useModelo(metaNuevoDiaCalendario, inicial);

    const crear_ = useCallback(
        async () => {
            await postDiaCalendario(calendario.id, modelo);
            publicar("dia_creado", modelo.fecha);
        },
        [calendario.id, modelo, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("alta_de_dia_cancelada"),
        [publicar],
    );

    const [crear, cancelar] = useForm(crear_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="crearDiaCalendario"
            titulo={t("calendario.crearDia")}
            onCerrar={cancelar}
        >
            <div className="CrearDiaCalendario">
                <quimera-formulario>
                    <QDate label={t("calendario.fecha")} {...uiProps("fecha")} />
                    <QSelect
                        label={t("calendario.tipoDia")}
                        {...uiProps("tipo")}
                        opciones={tiposDiaCalendario.map((tipo) => ({
                            valor: tipo,
                            descripcion: t(`calendario.tiposDia.${tipo}`),
                        }))}
                    />
                    <QInput label={t("calendario.descripcion")} {...uiProps("descripcion")} ref={focus} />
                    <SelectorTurnoCalendario
                        label={t("calendario.turnoDelDia")}
                        {...uiProps("turnoId", "turnoDescripcion")}
                        deshabilitado={modelo.tipo !== "ESPECIAL"}
                    />
                </quimera-formulario>

                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("calendario.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
