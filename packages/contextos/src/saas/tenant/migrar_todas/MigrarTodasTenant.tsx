import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { useTSaas } from "../../i18n/index.ts";

export const MigrarTodasTenant = ({ publicar }: { publicar: EmitirEvento }) => {
    const t = useTSaas();
    const migrar_ = useCallback(
        async () => { await publicar("migracion_confirmada"); },
        [publicar]
    );
    const cancelar_ = useCallback(() => publicar("migracion_cancelada"), [publicar]);

    const [migrar, cancelar] = useForm(migrar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="migrarTodasTenant"
            abierto={true}
            titulo={t("tenant.migrarTodasTitulo")}
            mensaje={t("tenant.migrarTodasMensaje")}
            labelAceptar={t("tenant.migrarTodas")}
            onCerrar={cancelar}
            onAceptar={migrar}
        />
    );
};
