import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { PlantillaEmail } from "../diseño.ts";
import { etiquetaPlantillaEmail } from "../dominio.ts";
import { deletePlantillaEmail } from "../infraestructura.ts";
import { useTComun } from "../../i18n/index.ts";

export const BorrarPlantillaEmail = ({ publicar, plantillaEmail }: { plantillaEmail: PlantillaEmail; publicar: EmitirEvento }) => {
    const t = useTComun();
    const borrar_ = useCallback(async () => {
        await deletePlantillaEmail(plantillaEmail.id);
        publicar("plantilla_email_borrado", plantillaEmail);
    }, [publicar, plantillaEmail]);

    const cancelar_ = useCallback(() => publicar("borrado_cancelado"), [publicar]);

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarPlantillaEmail"
            abierto={true}
            titulo={t("plantillaEmail.borrarPlantillaEmail")}
            mensaje={t("plantillaEmail.confirmaBorrarPlantillaEmail", { plantillaEmail: etiquetaPlantillaEmail(plantillaEmail) })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
