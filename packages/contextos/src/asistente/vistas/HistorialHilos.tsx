import { useEffect, useState } from "react";
import { IconMessageCircle, IconMicrophone, IconTrash } from "@tabler/icons-react";
import { QModalConfirmacion } from "@olula/componentes/moleculas/qmodalconfirmacion.tsx";
import { borrarHilo, listarHilos } from "#/asistente/infraestructura.ts";
import type { HiloIa } from "#/asistente/diseño.ts";
import { hiloDeVoz } from "#/asistente/dominio.ts";
import "./HistorialHilos.css";
import { useTAsistente } from "#/asistente/i18n/index.ts";

interface Props {
    threadIdActivo: string | null;
    onSeleccionar: (threadId: string) => void;
    /** Se invoca tras borrar con éxito el hilo que estaba activo — el padre debe
     * limpiar la conversación en curso (p. ej. iniciar una nueva), ya que su
     * checkpointer/historial ha dejado de existir en el servidor. */
    onHiloActivoBorrado: () => void;
}

export function HistorialHilos({ threadIdActivo, onSeleccionar, onHiloActivoBorrado }: Props) {
    const t = useTAsistente();
    const [hilos, setHilos] = useState<HiloIa[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [hiloABorrar, setHiloABorrar] = useState<HiloIa | null>(null);

    useEffect(() => {
        let cancelado = false;
        listarHilos()
            .then(resultado => { if (!cancelado) setHilos(resultado); })
            .catch(() => { if (!cancelado) setError("cargar"); });
        return () => { cancelado = true; };
    }, []);

    const confirmarBorrado = async () => {
        if (!hiloABorrar) return;
        await borrarHilo(hiloABorrar.threadId);
        setHilos(prev => (prev ?? []).filter(h => h.threadId !== hiloABorrar.threadId));
        if (hiloABorrar.threadId === threadIdActivo) onHiloActivoBorrado();
        setHiloABorrar(null);
    };

    if (error) return <p className="asistente-historial__estado">{t("historial.noSePudoCargar")}</p>;
    if (hilos === null) return <p className="asistente-historial__estado">{t("historial.cargandoConversaciones")}</p>;
    if (hilos.length === 0) return <p className="asistente-historial__estado">{t("historial.sinConversaciones")}</p>;

    // El hilo de voz (modo manos libres) va siempre el primero: es uno fijo por usuario.
    const hiloVoz = hiloDeVoz(hilos);
    const hilosOrdenados = hiloVoz ? [hiloVoz, ...hilos.filter(h => h !== hiloVoz)] : hilos;

    return (
        <>
            <ul className="asistente-historial__lista">
                {hilosOrdenados.map(hilo => (
                    <li key={hilo.threadId} className="asistente-historial__fila">
                        <button
                            type="button"
                            className={
                                "asistente-historial__item" +
                                (hilo.threadId === threadIdActivo ? " asistente-historial__item--activo" : "")
                            }
                            onClick={() => onSeleccionar(hilo.threadId)}
                        >
                            {hilo === hiloVoz ? <IconMicrophone size={15} /> : <IconMessageCircle size={15} />}
                            <span className="asistente-historial__titulo">
                                {hilo === hiloVoz ? t("historial.conversacionPorVoz") : hilo.titulo}
                            </span>
                        </button>
                        <button
                            type="button"
                            aria-label={t("historial.borrarConversacion")}
                            title={t("historial.borrarConversacion")}
                            className="asistente-historial__borrar"
                            onClick={() => setHiloABorrar(hilo)}
                        >
                            <IconTrash size={15} />
                        </button>
                    </li>
                ))}
            </ul>
            <QModalConfirmacion
                nombre="confirmarBorrarHiloIa"
                abierto={hiloABorrar !== null}
                titulo={t("historial.borrarConversacion")}
                mensaje={
                    hiloABorrar
                        ? t("historial.seguroBorrar", { titulo: hiloABorrar.titulo })
                        : undefined
                }
                onCerrar={() => setHiloABorrar(null)}
                onAceptar={confirmarBorrado}
                labelAceptar={t("historial.borrar")}
            />
        </>
    );
}
