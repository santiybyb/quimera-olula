import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { RegistroModelo347 } from "../diseño.ts";
import { deleteRegistroModelo347 } from "../infraestructura.ts";
import { useTContabilidad } from "../../i18n/index.ts";

export const BorrarRegistroModelo347 = ({
    registro,
    onBorrado,
    onCancelar,
}: {
    registro: RegistroModelo347;
    onBorrado: () => void;
    onCancelar: () => void;
}) => {
    const t = useTContabilidad();
    const borrar_ = useCallback(async () => {
        await deleteRegistroModelo347(registro.modeloId, registro.id);
        onBorrado();
    }, [onBorrado, registro]);

    const [borrar, cancelar] = useForm(borrar_, onCancelar);

    return (
        <QModalConfirmacion
            nombre="borrarRegistroModelo347"
            abierto={true}
            titulo={t("modelo_347.borrarRegistro")}
            mensaje={t("modelo_347.confirmaBorrarRegistro", { nombre: registro.nombre, nif: registro.nifDeclarado })}
            onCerrar={cancelar}
            onAceptar={borrar}
            destructivo
        />
    );
};
