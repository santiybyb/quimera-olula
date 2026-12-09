import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useContext } from "react";
import { OrdenProduccion } from "../diseño.ts";
import { postSacarProcesoOrden } from "../infraestructura.ts";
import { useTProduccion } from "#/produccion/i18n/index.ts";

/** «Sacar proceso»: la orden vuelve a pendiente sin lanzar; se recarga con error o sin él. */
export const SacarProcesoOrden = ({
    orden,
    cerrar,
    recargar,
}: {
    orden: OrdenProduccion;
    cerrar: () => void;
    recargar: () => Promise<void>;
}) => {
    const t = useTProduccion();
    const { intentar } = useContext(ContextoError);
    const sacar = async () => {
        try {
            await intentar(() => postSacarProcesoOrden(orden.id));
        } catch {
            // `intentar` ya muestra el error (p. ej. 409) y se recarga la orden.
        } finally {
            cerrar();
            await recargar();
        }
    };

    return (
        <QModalConfirmacion
            nombre="sacarProcesoOrden"
            abierto={true}
            titulo={t("orden.sacarProceso")}
            mensaje={t("orden.textoSacarProceso", { orden: orden.id })}
            labelAceptar={t("orden.sacarProceso")}
            destructivo
            onCerrar={cerrar}
            onAceptar={sacar}
        />
    );
};
