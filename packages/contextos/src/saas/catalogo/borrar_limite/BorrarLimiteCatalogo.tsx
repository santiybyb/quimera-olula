import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { LimiteCatalogo } from "../diseño.js";
import { deleteLimite } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const BorrarLimiteCatalogo = ({ publicar, limite }: { publicar: EmitirEvento; limite: LimiteCatalogo }) => {
    const t = useTSaas();
    const borrar_ = useCallback(
        async () => {
            await deleteLimite(limite.id);
            publicar("limite_borrado");
        },
        [publicar, limite]
    );
    const cancelar_ = useCallback(() => publicar("borrado_cancelado"), [publicar]);

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarLimiteCatalogo"
            abierto={true}
            titulo={t("catalogo.borrarLimite")}
            mensaje={t("catalogo.confirmarBorrarLimite", { nombre: limite.nombre })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
