import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback } from "react";
import { CentroTrabajo } from "../diseño.js";
import { deleteCentroTrabajo } from "../infraestructura.js";

export const BorrarCentroTrabajo = ({
    publicar,
    centroTrabajo,
}: {
    centroTrabajo: CentroTrabajo;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const borrar_ = useCallback(
        async () => {
            await deleteCentroTrabajo(centroTrabajo.id);
            publicar("centro_trabajo_borrado", centroTrabajo);
        },
        [publicar, centroTrabajo],
    );

    const cancelar_ = useCallback(
        () => publicar("borrado_cancelado"),
        [publicar],
    );

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarCentroTrabajo"
            abierto={true}
            titulo={t("centroTrabajo.borrarCentroTrabajo")}
            mensaje={t("centroTrabajo.estaSeguroDeQueDeseaBorrar", { nombre: centroTrabajo.descripcion })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
