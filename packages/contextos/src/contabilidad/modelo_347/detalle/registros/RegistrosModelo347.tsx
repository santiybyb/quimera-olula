import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { puede } from "@olula/lib/dominio.ts";
import { useCallback, useContext, useEffect, useState } from "react";
import { BorrarRegistroModelo347 } from "../../borrar_registro/BorrarRegistroModelo347.tsx";
import { CambiarRegistroModelo347 } from "../../cambiar_registro/CambiarRegistroModelo347.tsx";
import { Modelo347, RegistroModelo347 } from "../../diseño.ts";
import {
    ESTADO_POR_ENVIAR,
    REGLA_MODELO_347,
    registrosPorEnviar,
    textoResultadoEmails,
    textoResultadoEnvio,
} from "../../dominio.ts";
import {
    calcularEmailsModelo347,
    enviarEmailsModelo347,
    getRegistrosModelo347,
} from "../../infraestructura.ts";
import { metaTablaRegistrosModelo347 } from "./diseño.ts";
import { useTContabilidad } from "../../../i18n/index.ts";

type Modal = "CAMBIANDO" | "BORRANDO" | "CONFIRMANDO_ENVIO" | null;

/** Registros de declarados (co_modelo347_tipo2d) con sus emails y su estado de envío. */
export const RegistrosModelo347 = ({
    modelo,
    version,
    onCambiado,
}: {
    modelo: Modelo347;
    version: number;
    onCambiado: () => void;
}) => {
    const t = useTContabilidad();
    const { intentar } = useContext(ContextoError);
    const [registros, setRegistros] = useState<RegistroModelo347[]>([]);
    const [cargando, setCargando] = useState(true);
    const [activo, setActivo] = useState<RegistroModelo347 | null>(null);
    const [modal, setModal] = useState<Modal>(null);
    const [ocupado, setOcupado] = useState(false);
    const [mensaje, setMensaje] = useState<string | null>(null);

    const recargar = useCallback(async () => {
        setCargando(true);
        try {
            const leidos = await getRegistrosModelo347(modelo.id);
            setRegistros(leidos);
            setActivo((previo) => leidos.find((r) => r.id === previo?.id) ?? null);
        } finally {
            setCargando(false);
        }
    }, [modelo.id]);

    useEffect(() => { recargar(); }, [recargar, version]);

    const ejecutar = useCallback(async (accion: () => Promise<string>) => {
        if (ocupado) return;
        setOcupado(true);
        try {
            setMensaje(await intentar(accion));
            await recargar();
        } finally {
            setOcupado(false);
        }
    }, [intentar, ocupado, recargar]);

    const calcularEmails = () =>
        ejecutar(async () => textoResultadoEmails(await calcularEmailsModelo347(modelo.id)));

    const enviar = (ids?: string[]) => {
        setModal(null);
        return ejecutar(async () => textoResultadoEnvio(await enviarEmailsModelo347(modelo.id, ids)));
    };

    const terminarModal = async (cambiado: boolean) => {
        setModal(null);
        if (!cambiado) return;
        await recargar();
        onCambiado();
    };

    const autorizado = puede(REGLA_MODELO_347);
    const pendientes = registrosPorEnviar(registros).length;
    const activoPorEnviar = activo?.estadoEnvio === ESTADO_POR_ENVIAR && !!activo.emailsEnvio;

    return (
        <div className="RegistrosModelo347">
            <div className="botones maestro-botones">
                <QBoton onClick={calcularEmails} deshabilitado={!autorizado || ocupado || !registros.length}>
                    {t("modelo_347.calcularEmails")}
                </QBoton>
                <QBoton onClick={() => setModal("CONFIRMANDO_ENVIO")} deshabilitado={!autorizado || ocupado || !pendientes}>
                    {t("modelo_347.enviarEmails", { pendientes })}
                </QBoton>
                <QBoton onClick={() => activo && enviar([activo.id])} deshabilitado={!autorizado || ocupado || !activoPorEnviar}>
                    {t("modelo_347.enviarSeleccionado")}
                </QBoton>
                <QBoton onClick={() => setModal("CAMBIANDO")} deshabilitado={!autorizado || !activo}>
                    {t("modelo_347.editarRegistro")}
                </QBoton>
                <QBoton onClick={() => setModal("BORRANDO")} deshabilitado={!autorizado || !activo}>
                    {t("modelo_347.borrarRegistro")}
                </QBoton>
            </div>
            <QTabla
                metaTabla={metaTablaRegistrosModelo347}
                datos={registros}
                cargando={cargando}
                seleccionadaId={activo?.id}
                onSeleccion={setActivo}
                orden={["nombre", "ASC"]}
                totalEntidades={registros.length}
            />

            {modal === "CAMBIANDO" && activo && (
                <CambiarRegistroModelo347
                    registro={activo}
                    onGuardado={() => terminarModal(true)}
                    onCancelar={() => terminarModal(false)}
                />
            )}
            {modal === "BORRANDO" && activo && (
                <BorrarRegistroModelo347
                    registro={activo}
                    onBorrado={() => { setActivo(null); return terminarModal(true); }}
                    onCancelar={() => terminarModal(false)}
                />
            )}
            {modal === "CONFIRMANDO_ENVIO" && (
                <QModalConfirmacion
                    nombre="enviarEmailsModelo347"
                    abierto={true}
                    titulo={t("modelo_347.enviarEmailsTitulo")}
                    mensaje={t("modelo_347.confirmaEnviar", { pendientes })}
                    onCerrar={() => setModal(null)}
                    onAceptar={() => enviar()}
                />
            )}
            {mensaje !== null && (
                <QModalConfirmacion
                    nombre="resultadoRegistrosModelo347"
                    abierto={true}
                    titulo={t("modelo_347.titulo")}
                    mensaje={mensaje}
                    mostrarCancelar={false}
                    onCerrar={() => setMensaje(null)}
                    onAceptar={() => setMensaje(null)}
                />
            )}
        </div>
    );
};
