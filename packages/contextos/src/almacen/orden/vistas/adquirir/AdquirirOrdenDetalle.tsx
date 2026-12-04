import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QIcono } from "@olula/componentes/atomos/qicono.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useCallback, useContext, useState } from "react";
import { useTAlmacen } from "../../../i18n/index.ts";
import { OrdenAlmacen } from "../../diseño.ts";
import { usuarioActualId } from "../../dominio.ts";
import { adquirirOrden } from "../../infraestructura.ts";
import "./AdquirirOrdenDetalle.css";

/**
 * Sobre las líneas del detalle: adquirir la orden (pasar a ser su responsable) con un botón con el
 * candado y el usuario actual. Si la tiene otro, pide confirmación antes de quitársela. Si ya es
 * del usuario, lo indica con el candado cerrado. Solo lee su responsable: libre, hay que adquirirla.
 */
export const AdquirirOrdenDetalle = ({
    orden,
    onAdquirida,
}: {
    orden: OrdenAlmacen;
    onAdquirida: () => void;
}) => {
    const t = useTAlmacen();
    const { intentar } = useContext(ContextoError);
    const [confirmando, setConfirmando] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const yo = usuarioActualId();
    const responsable = orden.idResponsable ?? null;

    const adquirir = useCallback(async (forzar: boolean) => {
        setConfirmando(false);
        setOcupado(true);
        try {
            await intentar(async () => {
                await adquirirOrden(orden.id, forzar);
                onAdquirida();
            });
        } finally {
            setOcupado(false);
        }
    }, [orden.id, intentar, onAdquirida]);

    if (!yo || orden.estado === "TERMINADA") return null;

    if (responsable === yo) {
        return (
            <div className="AdquirirOrden AdquirirOrden--mia" title={t("orden.laOrdenEsTuya", { usuario: yo })}>
                <QIcono nombre="candado" tamaño="sm" />
                <span>{yo}</span>
            </div>
        );
    }

    return (
        <div className="AdquirirOrden">
            <QBoton
                variante="borde"
                deshabilitado={ocupado}
                onClick={() => (responsable ? setConfirmando(true) : adquirir(false))}
                props={{ "aria-label": t("orden.adquirirLaOrdenPara", { usuario: yo }), title: t("orden.adquirirLaOrdenPara", { usuario: yo }) }}
            >
                <QIcono nombre="candado_abierto" tamaño="sm" />
                {yo}
            </QBoton>
            <span className="AdquirirOrden__otro">
                {responsable
                    ? t("orden.laTieneUsuario", { usuario: responsable })
                    : t("orden.adquierelaParaLeer")}
            </span>

            {confirmando && responsable && (
                <QModal abierto={true} nombre="quitarOrden" titulo={t("orden.ordenDeOtroUsuario")} onCerrar={() => setConfirmando(false)}>
                    <p>{t("orden.laOrdenLaTieneOtro", { orden: orden.id, usuario: responsable })}</p>
                    <div className="botones maestro-botones">
                        <QBoton variante="borde" onClick={() => setConfirmando(false)}>{t("orden.cancelar")}</QBoton>
                        <QBoton deshabilitado={ocupado} onClick={() => adquirir(true)}>{t("orden.quedarmela")}</QBoton>
                    </div>
                </QModal>
            )}
        </div>
    );
};
