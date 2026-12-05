import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { useTComun } from "../../i18n/index.ts";
import { Tarea } from "../diseño.js";
import { deleteTarea } from "../infraestructura.js";

export const BorrarTarea = ({
    publicar,
    tarea,
}: {
    tarea: Tarea;
    publicar: EmitirEvento;
}) => {
    const t = useTComun();

    const borrar_ = useCallback(
        async () => {
            await deleteTarea(tarea.id);
            publicar("tarea_borrada", tarea);
        },
        [publicar, tarea]
    );

    const cancelar_ = useCallback(
        () => publicar("borrado_cancelado"),
        [publicar]
    );

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarTarea"
            abierto={true}
            titulo={t("tarea.borrarTarea")}
            mensaje={t("tarea.seguroBorrar", { titulo: tarea.titulo })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
