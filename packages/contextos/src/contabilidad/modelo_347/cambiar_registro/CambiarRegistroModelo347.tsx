import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback } from "react";
import { RegistroModelo347 } from "../diseño.ts";
import { opcionesClave, opcionesEstadoEnvio } from "../dominio.ts";
import { patchRegistroModelo347 } from "../infraestructura.ts";
import { cambiosRegistroModelo347, metaRegistroModelo347 } from "./cambiar_registro.ts";
import { useTContabilidad } from "../../i18n/index.ts";

/** Edición a mano de un registro de declarado. Se pierde si se vuelve a calcular el modelo. */
export const CambiarRegistroModelo347 = ({
    registro,
    onGuardado,
    onCancelar,
}: {
    registro: RegistroModelo347;
    onGuardado: () => void;
    onCancelar: () => void;
}) => {
    const t = useTContabilidad();
    const { modelo, uiProps, valido } = useModelo(metaRegistroModelo347, registro);

    const guardar_ = useCallback(async () => {
        const cambios = cambiosRegistroModelo347(registro, modelo);
        if (Object.keys(cambios).length > 0) {
            await patchRegistroModelo347(registro.modeloId, registro.id, cambios);
        }
        onGuardado();
    }, [modelo, onGuardado, registro]);

    const [guardar, cancelar] = useForm(guardar_, onCancelar);

    return (
        <QModal abierto={true} nombre="cambiarRegistroModelo347" titulo={t("modelo_347.editarRegistro")} onCerrar={cancelar}>
            <div className="CambiarRegistroModelo347">
                <quimera-formulario>
                    <QInput label={t("modelo_347.nif")} {...uiProps("nifDeclarado")} />
                    <QInput label={t("modelo_347.nombre")} {...uiProps("nombre")} />
                    <QSelect label={t("modelo_347.clave")} opciones={opcionesClave} {...uiProps("clave")} />
                    <QInput label={t("modelo_347.provincia")} {...uiProps("provincia")} />
                    <QInput label={t("modelo_347.importe")} {...uiProps("importe")} />
                    <QInput label={t("modelo_347.t1")} {...uiProps("importeT1")} />
                    <QInput label={t("modelo_347.t2")} {...uiProps("importeT2")} />
                    <QInput label={t("modelo_347.t3")} {...uiProps("importeT3")} />
                    <QInput label={t("modelo_347.t4")} {...uiProps("importeT4")} />
                    <QInput label={t("modelo_347.importeMetalico")} {...uiProps("importeMetalico")} />
                    <QInput label={t("modelo_347.emailsEnvio")} {...uiProps("emailsEnvio")} />
                    <QSelect label={t("modelo_347.estadoEnvio")} opciones={opcionesEstadoEnvio} {...uiProps("estadoEnvio")} />
                </quimera-formulario>
                <div className="botones maestro-botones">
                    <QBoton onClick={guardar} deshabilitado={!valido}>
                        {t("modelo_347.guardar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
