import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { CalendarioConDias, DiaCalendario } from "../diseño.js";
import { deleteDiaCalendario } from "../infraestructura.js";

export const BorrarDiaCalendario = ({
    calendario,
    dia,
    publicar,
}: {
    calendario: CalendarioConDias;
    dia: DiaCalendario;
    publicar: EmitirEvento;
}) => {
    const t = useTEmpresa();

    const borrar_ = useCallback(
        async () => {
            await deleteDiaCalendario(calendario.id, dia.fecha);
            publicar("dia_borrado", dia.fecha);
        },
        [calendario.id, dia, publicar],
    );

    const cancelar_ = useCallback(
        () => publicar("borrado_de_dia_cancelado"),
        [publicar],
    );

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="confirmarBorrarDiaCalendario"
            abierto={true}
            titulo={t("calendario.borrarDia")}
            mensaje={t("calendario.estaSeguroDeQueDeseaBorrarDia", {
                fecha: dia.fecha,
                descripcion: dia.descripcion,
            })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
