import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QCheckbox } from "@olula/componentes/atomos/qcheckbox.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { SelectorTipoTarea } from "../../tipo_tarea/SelectorTipoTarea.tsx";
import { FormTareaProceso } from "../diseño.ts";
import { LONGITUD_DESCRIPCION_TIPO_PROCESO, metaFormTareaProceso } from "../dominio.ts";
import { useTProduccion } from "../../i18n/index.ts";

/**
 * Alta o cambio de una tarea del tipo de proceso. En un tipo secuencial las marcas de inicial y
 * final las pone el servidor según el orden.
 */
export const ModalTareaProceso = ({
    titulo,
    inicial,
    secuencial,
    guardar,
    cerrar,
}: {
    titulo: string;
    /** Constante mientras el modal está abierto. */
    inicial: FormTareaProceso;
    secuencial: boolean;
    guardar: (tarea: FormTareaProceso) => Promise<void>;
    cerrar: () => void;
}) => {
    const t = useTProduccion();
    const { modelo, uiProps, valido } = useModelo(metaFormTareaProceso, inicial);

    const guardar_ = useCallback(() => guardar(modelo), [guardar, modelo]);
    const [aceptar, cancelar] = useForm(guardar_, cerrar);

    return (
        <QModal abierto={true} nombre="tareaProceso" titulo={titulo} onCerrar={cancelar}>
            <div className="ModalTareaProceso">
                <quimera-formulario>
                    <SelectorTipoTarea {...uiProps("tipoTareaId")} />
                    <QInput label={t("tipo_proceso.descripcionVaciaTipo")} {...uiProps("descripcion")}
                        maxLength={LONGITUD_DESCRIPCION_TIPO_PROCESO} />
                    <QInput label={t("tipo_proceso.ordenVacio")} {...uiProps("orden")} />
                    <QCheckbox label={t("tipo_proceso.marcaInicial")} {...uiProps("inicial")} deshabilitado={secuencial} />
                    <QCheckbox label={t("tipo_proceso.marcaFinal")} {...uiProps("final")} deshabilitado={secuencial} />
                    <QCheckbox label={t("tipo_proceso.terminaEnUnPaso")} {...uiProps("terminaEnUnPaso")} />
                    <QCheckbox label={t("tipo_proceso.verificarConsumos")} {...uiProps("verificarConsumos")} />
                    <QCheckbox label={t("tipo_proceso.marcaOpcional")} {...uiProps("opcional")} />
                </quimera-formulario>
                {secuencial && (
                    <p className="nota-secuencial">
                        {t("tipo_proceso.notaSecuencialTareas")}
                    </p>
                )}
                <div className="botones maestro-botones">
                    <QBoton onClick={aceptar} deshabilitado={!valido}>{t("comun.guardar")}</QBoton>
                </div>
            </div>
        </QModal>
    );
};
