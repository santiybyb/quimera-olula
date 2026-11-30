import { getImpresorasEtiquetas } from "#/almacen/orden/infraestructura.ts";
import { ImpresoraEtiquetas } from "#/almacen/orden/diseño.ts";
import { impresionEtiquetasActiva } from "#/almacen/orden/dominio.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal, QSelect } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { Filtro, Orden } from "@olula/lib/diseño.ts";
import { imprimir_blob } from "@olula/lib/impresion.ts";
import { usePreferencia } from "@olula/lib/usePreferencia.ts";
import { useCallback, useContext, useEffect, useState } from "react";
import { useTAlmacen } from "../../../i18n/index.ts";
import {
    getEtiquetasUbicacionPdf,
    getUbicaciones,
    MAX_ETIQUETAS_UBICACION,
    postImprimirEtiquetasUbicacion,
} from "../../infraestructura.ts";

/**
 * Etiquetas de las ubicaciones del filtro actual del listado (una por ubicación, con su código de
 * barras), para pegarlas en los huecos y leerlas con el lector. En PDF y, con el plugin
 * `impresion`, también directas a una impresora de etiquetas de red (recuerda la última).
 */
export const EtiquetasUbicaciones = ({
    filtro,
    orden,
    onCerrar,
}: {
    filtro: Filtro;
    orden: Orden;
    onCerrar: () => void;
}) => {
    const t = useTAlmacen();
    const { intentar } = useContext(ContextoError);
    const [ids, setIds] = useState<string[] | null>(null);
    const [total, setTotal] = useState(0);
    const [impresoras, setImpresoras] = useState<ImpresoraEtiquetas[]>([]);
    const [preferida, setPreferida] = usePreferencia("almacen.impresora-etiquetas", "");
    const conImpresora = impresionEtiquetasActiva();

    useEffect(() => {
        let vigente = true;
        intentar(async () => {
            const { datos, total } = await getUbicaciones(
                filtro, orden, { limite: MAX_ETIQUETAS_UBICACION, pagina: 1 });
            if (!vigente) return;
            setIds(datos.map((u) => u.id));
            setTotal(total);
            if (conImpresora) {
                const leidas = await getImpresorasEtiquetas();
                if (vigente) setImpresoras(leidas);
            }
        });
        return () => { vigente = false; };
    }, [filtro, orden, conImpresora, intentar]);

    const impresora = impresoras.some((i) => i.codigo === preferida)
        ? preferida
        : impresoras.length === 1 ? impresoras[0].codigo : "";

    const pdf = useCallback(async () => {
        if (!ids?.length) return;
        await intentar(async () => imprimir_blob(await getEtiquetasUbicacionPdf(ids)));
    }, [ids, intentar]);

    const enImpresora = useCallback(async () => {
        if (!ids?.length || !impresora) return;
        await intentar(async () => {
            await postImprimirEtiquetasUbicacion(ids, impresora);
            setPreferida(impresora);
            onCerrar();
        });
    }, [ids, impresora, intentar, setPreferida, onCerrar]);

    return (
        <QModal abierto={true} nombre="etiquetasUbicaciones" titulo={t("ubicacion.etiquetasDeUbicacion")} onCerrar={onCerrar}>
            {ids === null ? null : (
                <>
                    <p>{t("ubicacion.seImprimenNEtiquetas", { n: ids.length })}</p>
                    {total > MAX_ETIQUETAS_UBICACION && (
                        <p>{t("ubicacion.demasiadasEtiquetas", { n: total, max: MAX_ETIQUETAS_UBICACION })}</p>
                    )}
                    {conImpresora && (impresoras.length === 0 ? (
                        <p>{t("ubicacion.sinImpresoras")}</p>
                    ) : (
                        <quimera-formulario>
                            <QSelect
                                label={t("ubicacion.impresora")}
                                nombre="impresora"
                                valor={impresora}
                                opciones={impresoras.map((i) => ({
                                    valor: i.codigo,
                                    descripcion: `${i.codigo} - ${i.descripcion} (${i.anchoMm}×${i.altoMm} mm)`,
                                }))}
                                onChange={(opcion) => setPreferida(opcion?.valor ?? "")}
                            />
                        </quimera-formulario>
                    ))}
                    <div className="botones maestro-botones">
                        <QBoton variante="borde" onClick={pdf} deshabilitado={!ids.length}>
                            {t("ubicacion.descargarPdf")}
                        </QBoton>
                        {conImpresora && impresoras.length > 0 && (
                            <QBoton onClick={enImpresora} deshabilitado={!ids.length || !impresora}>
                                {t("ubicacion.imprimir")}
                            </QBoton>
                        )}
                    </div>
                </>
            )}
        </QModal>
    );
};
