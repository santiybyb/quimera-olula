import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { SelectorTurnoCalendario } from "../componentes/SelectorTurnoCalendario.js";
import { CalendarioConDias, DiaCalendario } from "../diseño.js";
import { edicionDeDia, metaEdicionDiaCalendario, tiposDiaCalendario } from "../dominio.js";
import { patchDiaCalendario } from "../infraestructura.js";
import "./CambiarDiaCalendario.css";

/**
 * Modal de cambio de un día propio (la fecha no se cambia: se borra y se crea otro).
 * Emite "dia_cambiado" con el día o "cambio_de_dia_cancelado".
 */
export const CambiarDiaCalendario = ({
    calendario,
    dia,
    turnos,
    publicar,
}: {
    calendario: CalendarioConDias;
    dia: DiaCalendario;
    turnos: Record<string, string>;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();

    // Estable mientras no cambie el día: useModelo se reinicia con la identidad del inicial.
    const inicial = useMemo(() => edicionDeDia(dia, turnos), [dia, turnos]);

    const { modelo, uiProps, valido } = useModelo(metaEdicionDiaCalendario, inicial);

    const cambiar_ = useCallback(
        async () => {
            await patchDiaCalendario(calendario.id, dia.fecha, {
                tipo: modelo.tipo,
                descripcion: modelo.descripcion,
                turnoId: modelo.turnoId,
            });
            publicar("dia_cambiado", dia);
        },
        [calendario.id, dia, modelo, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("cambio_de_dia_cancelado"),
        [publicar],
    );

    const [cambiar, cancelar] = useForm(cambiar_, cancelar_);

    const focus = useFocus();

    return (
        <QModal
            abierto={true}
            nombre="cambiarDiaCalendario"
            titulo={t("calendario.cambiarDia", { fecha: dia.fecha })}
            onCerrar={cancelar}
        >
            <div className="CambiarDiaCalendario">
                <quimera-formulario>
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
                    <QBoton onClick={cambiar} deshabilitado={!valido}>
                        {t("calendario.cambiar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
