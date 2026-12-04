import { QBoton } from "@olula/componentes/atomos/qboton.tsx";

import { QModal } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.js";

import { useForm } from "@olula/lib/useForm.js";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useCallback, useMemo } from "react";
import { CamposPlantillaEmail } from "../detalle/CamposPlantillaEmail.tsx";
import { metaNuevoPlantillaEmail, nuevoPlantillaEmailVacio } from "../dominio.ts";
import { postPlantillaEmail } from "../infraestructura.ts";
import { useTComun } from "../../i18n/index.ts";

export const CrearPlantillaEmail = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTComun();
    const inicial = useMemo(nuevoPlantillaEmailVacio, []);

    const { modelo, uiProps, valido } = useModelo(metaNuevoPlantillaEmail, inicial);

    const crear_ = useCallback(async () => {
        const id = await postPlantillaEmail(modelo);
        publicar("plantilla_email_creado", id);
    }, [modelo, publicar]);

    const cancelar_ = useCallback(() => publicar("alta_de_plantilla_email_cancelada"), [publicar]);

    const [crear, cancelar] = useForm(crear_, cancelar_);

    return (
        <QModal abierto={true} nombre="crearPlantillaEmail" titulo={t("plantillaEmail.nuevaPlantillaEmail")} onCerrar={cancelar}>
            <div className="CrearPlantillaEmail">
                <quimera-formulario>
                    <CamposPlantillaEmail uiProps={uiProps} />
                </quimera-formulario>
                <div className="botones maestro-botones">
                    <QBoton onClick={crear} deshabilitado={!valido}>
                        {t("plantillaEmail.crear")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
