import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { ApiKey } from "../diseño.ts";
import { deleteApiKey } from "../infraestructura.ts";
import { useTAuth } from "#/auth/i18n/index.ts";

/** Confirma y revoca una clave. Emite "clave_revocada" (con la clave) o "revocacion_cancelada". */
export const RevocarApiKey = ({ clave, publicar }: { clave: ApiKey; publicar: EmitirEvento }) => {
    const t = useTAuth();
    const revocar_ = useCallback(async () => {
        await deleteApiKey(clave.id);
        publicar("clave_revocada", clave);
    }, [clave, publicar]);

    const cancelar_ = useCallback(() => publicar("revocacion_cancelada"), [publicar]);

    const [revocar, cancelar] = useForm(revocar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="revocarApiKey"
            abierto={true}
            titulo={t("apikey.revocarClaveDeApi")}
            mensaje={t("apikey.confirmarRevocar", { nombre: clave.nombre })}
            onCerrar={cancelar}
            onAceptar={revocar}
        />
    );
};
