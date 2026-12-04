import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { Tenant } from "../diseño.js";
import { bajaTenant } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const DarDeBajaTenant = ({ publicar, tenant }: { tenant: Tenant; publicar: EmitirEvento }) => {
    const t = useTSaas();
    const baja_ = useCallback(
        async () => {
            await bajaTenant(tenant.id);
            publicar("baja_confirmada");
        },
        [publicar, tenant]
    );
    const cancelar_ = useCallback(() => publicar("baja_cancelada"), [publicar]);

    const [baja, cancelar] = useForm(baja_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="darDeBajaTenant"
            abierto={true}
            titulo={t("tenant.darDeBajaTitulo")}
            mensaje={t("tenant.darDeBajaMensaje", { nombre: tenant.nombre })}
            labelAceptar={t("tenant.darDeBaja")}
            destructivo
            onCerrar={cancelar}
            onAceptar={baja}
        />
    );
};
