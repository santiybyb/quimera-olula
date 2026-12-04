import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo, useState } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { CalendarioConDias } from "../diseño.js";
import { metaCopiaDias, nuevaCopiaDias } from "../dominio.js";
import { postCopiarDiasCalendario } from "../infraestructura.js";
import "./CopiarDiasCalendario.css";

/**
 * Copia los días de un año a otro. Tras copiar, el mismo modal avisa de que los festivos
 * móviles (Semana Santa) hay que revisarlos a mano; al cerrarlo emite "dias_copiados" con el
 * año destino y el detalle recarga. Antes de copiar, "copia_de_dias_cancelada".
 */
export const CopiarDiasCalendario = ({
    calendario,
    anio,
    publicar,
}: {
    calendario: CalendarioConDias;
    /** Año que muestra el detalle: se propone como destino. */
    anio: number;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const inicial = useMemo(() => nuevaCopiaDias(anio), [anio]);
    const [copiado, setCopiado] = useState(false);

    const { modelo, uiProps, valido } = useModelo(metaCopiaDias, inicial);

    const copiar_ = useCallback(
        async () => {
            await postCopiarDiasCalendario(calendario.id, modelo);
            setCopiado(true);
        },
        [calendario.id, modelo],
    );

    const cancelar_ = useCallback(
        () => publicar("copia_de_dias_cancelada"),
        [publicar],
    );

    const [copiar, cancelar] = useForm(copiar_, cancelar_);

    const focus = useFocus(true);

    // Tras copiar, useForm se queda "aceptando" (el modal suele cerrarse solo): el cierre
    // del aviso no pasa por su cancelar, que quedaría bloqueado.
    const cerrar = useCallback(
        () => publicar("dias_copiados", modelo.anioDestino),
        [publicar, modelo.anioDestino],
    );

    return (
        <QModal
            abierto={true}
            nombre="copiarDiasCalendario"
            titulo={t("calendario.copiarDias")}
            onCerrar={copiado ? cerrar : cancelar}
        >
            <div className="CopiarDiasCalendario">
                {copiado ? (
                    <>
                        <p className="aviso-festivos-moviles" role="status">
                            {t("calendario.diasCopiados", {
                                origen: modelo.anioOrigen,
                                destino: modelo.anioDestino,
                            })}
                        </p>
                        <p className="aviso-festivos-moviles">{t("calendario.revisarFestivosMoviles")}</p>
                        <div className="botones maestro-botones">
                            <QBoton onClick={cerrar}>{t("calendario.cerrar")}</QBoton>
                        </div>
                    </>
                ) : (
                    <>
                        <quimera-formulario>
                            <QInput label={t("calendario.anioOrigen")} {...uiProps("anioOrigen")} />
                            <QInput label={t("calendario.anioDestino")} {...uiProps("anioDestino")} ref={focus} />
                        </quimera-formulario>
                        <div className="botones maestro-botones">
                            <QBoton onClick={copiar} deshabilitado={!valido}>
                                {t("calendario.copiar")}
                            </QBoton>
                        </div>
                    </>
                )}
            </div>
        </QModal>
    );
};
