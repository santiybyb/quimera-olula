import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { TipoProceso } from "../diseño.ts";
import {
    copiaTipoProcesoVacia,
    LONGITUD_CODIGO_TIPO_PROCESO,
    LONGITUD_DESCRIPCION_TIPO_PROCESO,
    metaCopiaTipoProceso,
} from "../dominio.ts";
import { copiarTipoProceso } from "../infraestructura.ts";
import { useTProduccion } from "../../i18n/index.ts";

/**
 * Copia el tipo de proceso con sus tareas (con códigos nuevos) y sus secuencias; los tiempos de
 * tareas no se copian. Llama a `copiado` con el id del tipo nuevo.
 */
export const CopiarTipoProceso = ({
    tipo,
    copiado,
    cerrar,
}: {
    tipo: TipoProceso;
    copiado: (id: string) => Promise<void>;
    cerrar: () => void;
}) => {
    const t = useTProduccion();
    const { modelo, uiProps, valido } = useModelo(metaCopiaTipoProceso, copiaTipoProcesoVacia);

    const copiar = useCallback(async () => {
        const id = await copiarTipoProceso(tipo.id, modelo);
        await copiado(id);
    }, [tipo.id, modelo, copiado]);

    const [aceptar, cancelar] = useForm(copiar, cerrar);
    const focus = useFocus();

    return (
        <QModal abierto={true} nombre="copiarTipoProceso" titulo={t("tipo_proceso.copiarTitulo", { id: tipo.id })} onCerrar={cancelar}>
            <div className="CopiarTipoProceso">
                <quimera-formulario>
                    <QInput label={t("tipo_proceso.codigoNuevo")} {...uiProps("nuevoId")} maxLength={LONGITUD_CODIGO_TIPO_PROCESO} ref={focus} />
                    <QInput label={t("tipo_proceso.descripcionVaciaOriginal")} {...uiProps("descripcion")}
                        maxLength={LONGITUD_DESCRIPCION_TIPO_PROCESO} />
                </quimera-formulario>
                <p>{t("tipo_proceso.notaCopia")}</p>
                <div className="botones maestro-botones">
                    <QBoton onClick={aceptar} deshabilitado={!valido}>{t("tipo_proceso.copiar")}</QBoton>
                </div>
            </div>
        </QModal>
    );
};
