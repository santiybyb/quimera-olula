import { Articulo } from "#/almacen/comun/componentes/Articulo.tsx";
import { ImpresoraEtiquetas } from "#/almacen/orden/diseño.ts";
import { getImpresorasEtiquetas } from "#/almacen/orden/infraestructura.ts";
import { abrirPdf } from "#/produccion/comun/pdf.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QSelect } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { usePreferencia } from "@olula/lib/usePreferencia.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useEffect, useState } from "react";
import { avisoImpresion, formEtiquetaMigracionVacio, metaEtiquetaMigracion, nombreEtiquetaMigracion, opcionesDesdeForm } from "../dominio.ts";
import { getEtiquetaMigracion, postImprimirEtiquetaMigracion } from "../infraestructura.ts";
import "#/comun/estilos/pagina_proceso.css";
import "./ImprimirEtiquetaMigracion.css";

/**
 * Etiqueta provisional del material que entra en el almacén, para pasarlo al SGA: un GS1
 * DataMatrix con referencia, lote, caducidad, cantidad y caja, y aparte el QR y el código de la
 * caja. La manda a una impresora de etiquetas de red (ZPL), como las etiquetas de caja de las
 * órdenes, y recuerda la última impresora elegida. Cada copia es un bulto con su propio LPN, que el
 * servidor reserva al imprimir (la caja la creará el proceso que lea la etiqueta). La vista previa
 * en PDF va sin caja. No crea el lote ni toca el stock. Tras imprimir conserva el artículo y vacía
 * el resto, para seguir etiquetando bultos del mismo artículo.
 */
export const ImprimirEtiquetaMigracion = () => {
    // Estable entre renders: useModelo resincroniza el modelo cuando cambia la identidad del inicial.
    const [formInicial] = useState(formEtiquetaMigracionVacio);
    const { modelo: form, uiProps, valido, init } = useModelo(metaEtiquetaMigracion, formInicial);
    const { intentar } = useContext(ContextoError);
    const [impresoras, setImpresoras] = useState<ImpresoraEtiquetas[] | null>(null);
    const [preferida, setPreferida] = usePreferencia("almacen.impresora-etiquetas", "");
    const [ocupado, setOcupado] = useState(false);
    const [aviso, setAviso] = useState("");

    useEffect(() => {
        let vigente = true;
        getImpresorasEtiquetas()
            .then((leidas) => { if (vigente) setImpresoras(leidas); })
            // Sin plugin impresion o sin impresoras: queda el PDF.
            .catch(() => { if (vigente) setImpresoras([]); });
        return () => { vigente = false; };
    }, []);

    const impresora = impresoras?.some((i) => i.codigo === preferida)
        ? preferida
        : impresoras?.length === 1 ? impresoras[0].codigo : "";

    const opcionesImpresora = (impresoras ?? []).map((i) => ({
        valor: i.codigo,
        descripcion: `${i.codigo} - ${i.descripcion} (${i.anchoMm}×${i.altoMm} mm)`,
    }));

    const seguirConElArticulo = () =>
        init({ ...formEtiquetaMigracionVacio(), articuloId: form.articuloId, descripcion: form.descripcion });

    const ejecutar = async (accion: () => Promise<unknown>, alTerminar: () => void) => {
        setOcupado(true);
        setAviso("");
        try {
            await intentar(accion);
            alTerminar();
            seguirConElArticulo();
        } catch {
            // `intentar` ya muestra el error (dato que GS1 no admite, impresora que no responde...).
        } finally {
            setOcupado(false);
        }
    };

    const imprimir = () => {
        const opciones = opcionesDesdeForm(form);
        let cajas: string[] = [];
        return ejecutar(
            async () => { cajas = await postImprimirEtiquetaMigracion({ ...opciones, impresora }); },
            () => {
                setPreferida(impresora);
                setAviso(avisoImpresion(cajas, impresora));
            },
        );
    };

    const verPdf = () => {
        const opciones = opcionesDesdeForm(form);
        return ejecutar(
            () => abrirPdf(() => getEtiquetaMigracion(opciones), nombreEtiquetaMigracion(opciones.articuloId)),
            () => undefined,
        );
    };

    const hayImpresoras = (impresoras ?? []).length > 0;

    return (
        <div className="ImprimirEtiquetaMigracion PaginaProceso">
            <h2>Etiquetas de migración a SGA</h2>
            <p className="nota-etiqueta-migracion">
                Etiqueta provisional GS1-128 para identificar el material al pasar al SGA. No crea lotes ni
                movimientos de stock. El lote se pide aunque el artículo no vaya por lotes; vacío, es stock
                general.
            </p>
            <quimera-formulario>
                <Articulo label="Referencia (SKU)" {...uiProps("articuloId", "descripcion")} />
                <QInput label="Código de lote" {...uiProps("lote")} opcional />
                <QDate label="Caducidad del lote" {...uiProps("caducidad")} opcional />
                <QInput label="Cantidad" {...uiProps("cantidad")} />
                <QInput label="Copias" {...uiProps("copias")} />
                {hayImpresoras && (
                    <QSelect
                        label="Impresora"
                        nombre="impresora"
                        valor={impresora}
                        opciones={opcionesImpresora}
                        onChange={(opcion) => setPreferida(opcion?.valor ?? "")}
                    />
                )}
            </quimera-formulario>
            {impresoras !== null && !hayImpresoras && (
                <p className="nota-etiqueta-migracion">
                    No hay impresoras de etiquetas configuradas (Almacén › Configuración): solo se puede ver la vista previa, sin caja.
                </p>
            )}
            <div className="botones maestro-botones">
                {hayImpresoras && (
                    <QBoton onClick={imprimir} deshabilitado={!valido || !impresora || ocupado}>
                        Imprimir etiqueta
                    </QBoton>
                )}
                <QBoton
                    variante={hayImpresoras ? "borde" : "solido"}
                    onClick={verPdf}
                    deshabilitado={!valido || ocupado}
                >
                    Vista previa (PDF)
                </QBoton>
            </div>
            <p className="aviso-etiqueta-migracion" role="status">{aviso}</p>
        </div>
    );
};
