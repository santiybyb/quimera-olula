import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { ExcepcionLimite } from "../suscripcion/diseño.js";
import { deleteExcepcionLimite } from "../suscripcion/infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const QuitarExcepcionLimite = ({
    publicar,
    idTenant,
    excepcion,
}: {
    publicar: EmitirEvento;
    idTenant: string;
    excepcion: ExcepcionLimite;
}) => {
    const t = useTSaas();
    const quitar_ = useCallback(
        async () => {
            await deleteExcepcionLimite(idTenant, excepcion.limiteId);
            publicar("excepcion_quitada");
        },
        [publicar, idTenant, excepcion]
    );
    const cancelar_ = useCallback(() => publicar("quitar_excepcion_cancelado"), [publicar]);

    const [quitar, cancelar] = useForm(quitar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="quitarExcepcionLimite"
            abierto={true}
            titulo={t("suscripcion.quitarExcepcion")}
            mensaje={t("suscripcion.quitarExcepcionMensaje", { limite: excepcion.limiteId })}
            labelAceptar={t("suscripcion.quitar")}
            destructivo
            onCerrar={cancelar}
            onAceptar={quitar}
        />
    );
};
