import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { CalendarioConDias } from "../diseño.js";
import { deleteCalendario } from "../infraestructura.js";

/**
 * Confirmación de borrado. Si el servidor responde 409 (calendario en uso) useForm muestra su
 * error y el modal sigue abierto.
 */
export const BorrarCalendario = ({
    publicar,
    calendario,
}: {
    calendario: CalendarioConDias;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();

    const borrar_ = useCallback(
        async () => {
            await deleteCalendario(calendario.id);
            publicar("calendario_borrado", calendario.id);
        },
        [publicar, calendario],
    );

    const cancelar_ = useCallback(
        () => publicar("borrado_cancelado"),
        [publicar],
    );

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarCalendario"
            abierto={true}
            titulo={t("calendario.borrarCalendario")}
            mensaje={t("calendario.estaSeguroDeQueDeseaBorrar", { descripcion: calendario.descripcion })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
