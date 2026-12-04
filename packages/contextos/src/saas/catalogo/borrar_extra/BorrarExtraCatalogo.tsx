import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { ExtraCatalogo } from "../diseño.js";
import { deleteExtra } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const BorrarExtraCatalogo = ({ publicar, extra }: { publicar: EmitirEvento; extra: ExtraCatalogo }) => {
    const t = useTSaas();
    const borrar_ = useCallback(
        async () => {
            await deleteExtra(extra.id);
            publicar("extra_borrado");
        },
        [publicar, extra]
    );
    const cancelar_ = useCallback(() => publicar("borrado_cancelado"), [publicar]);

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarExtraCatalogo"
            abierto={true}
            titulo={t("catalogo.borrarExtra")}
            mensaje={t("catalogo.confirmarBorrarExtra", { nombre: extra.nombre })}
            onCerrar={cancelar}
            onAceptar={borrar}
        />
    );
};
