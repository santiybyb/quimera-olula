import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { Detalle } from "@olula/componentes/detalle/Detalle.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.js";
import { QuimeraAcciones } from "@olula/componentes/moleculas/qacciones.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { puede } from "@olula/lib/dominio.ts";
import { useModelo } from "@olula/lib/useModelo.js";
import { useCallback, useEffect } from "react";
import { BorrarPlantillaEmail } from "../borrar/BorrarPlantillaEmail.tsx";
import { PlantillaEmail } from "../diseño.ts";
import { etiquetaPlantillaEmail, metaPlantillaEmail, REGLA_PLANTILLA_EMAIL } from "../dominio.ts";
import { CamposPlantillaEmail } from "./CamposPlantillaEmail.tsx";
import { contextoDetallePlantillaEmailInicial, guardarPlantillaEmail } from "./detalle.ts";
import { getMaquina } from "./maquina.ts";
import { useTComun } from "../../i18n/index.ts";

/** Formulario de Eneboo `plantillaemail.ui`. */
export const DetallePlantillaEmail = ({
    id,
    publicar = async () => {},
}: {
    id?: string;
    publicar?: EmitirEvento;
}) => {
    const t = useTComun();
    const { ctx, emitir } = useMaquina(getMaquina, contextoDetallePlantillaEmailInicial, publicar);

    const autoGuardar = useCallback(
        async (plantillaEmail: PlantillaEmail) => {
            await guardarPlantillaEmail(ctx, plantillaEmail);
            await emitir("plantilla_email_guardado");
        },
        [ctx, emitir]
    );

    const formModelo = useModelo(metaPlantillaEmail, ctx.plantillaEmail, autoGuardar);

    const { estado, plantillaEmail } = ctx;

    useEffect(() => {
        emitir("plantilla_email_id_cambiado", id, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!plantillaEmail.id) return null;

    const acciones = [
        {
            texto: t("plantillaEmail.borrar"),
            onClick: () => emitir("borrado_solicitado"),
            deshabilitado: !puede(REGLA_PLANTILLA_EMAIL),
            advertencia: true,
        },
    ];

    return (
        <Detalle
            id={id}
            obtenerTitulo={etiquetaPlantillaEmail}
            setEntidad={() => {}}
            entidad={plantillaEmail}
            cerrarDetalle={() => emitir("plantilla_email_deseleccionado", null, true)}
        >
            <div className="DetallePlantillaEmail">
                <div className="maestro-botones">
                    <QuimeraAcciones acciones={acciones} vertical />
                </div>
                <quimera-formulario>
                    <QInput label={t("plantillaEmail.identificador")} nombre="id" valor={plantillaEmail.id} soloLectura />
                    <CamposPlantillaEmail uiProps={formModelo.uiProps} />
                </quimera-formulario>
            </div>

            {estado === "BORRANDO" && <BorrarPlantillaEmail plantillaEmail={plantillaEmail} publicar={emitir} />}
        </Detalle>
    );
};
