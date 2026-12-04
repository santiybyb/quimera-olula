import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { useCallback } from "react";
import { Turno } from "../diseño.js";
import { deleteTurno } from "../infraestructura.js";

export const BorrarTurno = ({
    publicar,
    turno,
}: {
    turno: Turno;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();
    const borrar_ = useCallback(
        async () => {
            await deleteTurno(turno.id);
            publicar("turno_borrado", turno);
        },
        [publicar, turno],
    );

    const cancelar_ = useCallback(
        () => publicar("borrado_cancelado"),
        [publicar],
    );

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarTurno"
            abierto={true}
            titulo={t("turno.borrarTurno")}
            mensaje={t("turno.estaSeguroDeQueDeseaBorrar", { nombre: turno.descripcion })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
