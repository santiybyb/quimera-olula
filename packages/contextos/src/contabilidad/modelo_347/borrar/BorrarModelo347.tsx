import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { Modelo347 } from "../diseño.ts";
import { etiquetaModelo347 } from "../dominio.ts";
import { deleteModelo347 } from "../infraestructura.ts";
import { useTContabilidad } from "../../i18n/index.ts";

export const BorrarModelo347 = ({
    publicar,
    modelo,
}: {
    modelo: Modelo347;
    publicar: EmitirEvento;
}) => {
    const t = useTContabilidad();
    const borrar_ = useCallback(async () => {
        await deleteModelo347(modelo.id);
        publicar("modelo_347_borrado", modelo);
    }, [publicar, modelo]);

    const cancelar_ = useCallback(() => publicar("borrado_cancelado"), [publicar]);

    const [borrar, cancelar] = useForm(borrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="borrarModelo347"
            abierto={true}
            titulo={t("modelo_347.borrarModelo")}
            mensaje={t("modelo_347.confirmaBorrar", { modelo: etiquetaModelo347(modelo) })}
            onCerrar={cancelar}
            onAceptar={borrar}
            destructivo
        />
    );
};
