import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { EmitirEvento } from "@olula/lib/diseño.js";
import { useForm } from "@olula/lib/useForm.js";
import { useCallback } from "react";
import { Tenant } from "../diseño.js";
import { deleteBdTenant } from "../infraestructura.js";
import { useTSaas } from "../../i18n/index.ts";

export const EliminarBdTenant = ({ publicar, tenant }: { tenant: Tenant; publicar: EmitirEvento }) => {
    const t = useTSaas();
    const eliminar_ = useCallback(
        async () => {
            await deleteBdTenant(tenant.id);
            publicar("bd_eliminada");
        },
        [publicar, tenant]
    );
    const cancelar_ = useCallback(() => publicar("eliminacion_bd_cancelada"), [publicar]);

    const [eliminar, cancelar] = useForm(eliminar_, cancelar_);

    return (
        <QModalConfirmacion
            nombre="eliminarBdTenant"
            abierto={true}
            titulo={t("tenant.eliminarBdTitulo")}
            mensaje={t("tenant.eliminarBdMensaje", { bd: tenant.nombreBd, nombre: tenant.nombre })}
            labelAceptar={t("tenant.eliminarDefinitivamente")}
            destructivo
            onCerrar={cancelar}
            onAceptar={eliminar}
        />
    );
};
