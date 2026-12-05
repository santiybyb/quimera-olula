import { Articulo } from "#/almacen/comun/componentes/Articulo.tsx";
import { abrirPdf } from "#/produccion/comun/pdf.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QDate } from "@olula/componentes/atomos/qdate.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useState } from "react";
import { formEtiquetaMigracionVacio, metaEtiquetaMigracion, nombreEtiquetaMigracion, opcionesDesdeForm } from "../dominio.ts";
import { getEtiquetaMigracion } from "../infraestructura.ts";
import "#/comun/estilos/pagina_proceso.css";
import "./ImprimirEtiquetaMigracion.css";

/**
 * Etiqueta provisional GS1-128 del material que entra en el almacén, para pasarlo al SGA:
 * referencia, lote, caducidad y cantidad. Abre el PDF (100 × 150 mm) en una pestaña nueva. No
 * crea el lote ni toca el stock. Tras imprimir conserva el artículo y vacía el resto, para seguir
 * etiquetando bultos del mismo artículo.
 */
export const ImprimirEtiquetaMigracion = () => {
    const { modelo: form, uiProps, valido, init } = useModelo(metaEtiquetaMigracion, formEtiquetaMigracionVacio());
    const { intentar } = useContext(ContextoError);
    const [imprimiendo, setImprimiendo] = useState(false);

    const imprimir = async () => {
        const opciones = opcionesDesdeForm(form);
        setImprimiendo(true);
        try {
            await intentar(() =>
                abrirPdf(() => getEtiquetaMigracion(opciones), nombreEtiquetaMigracion(opciones.articuloId))
            );
            init({ ...formEtiquetaMigracionVacio(), articuloId: form.articuloId, descripcion: form.descripcion });
        } catch {
            // `intentar` ya muestra el error (dato que GS1 no admite, artículo que no existe).
        } finally {
            setImprimiendo(false);
        }
    };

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
            </quimera-formulario>
            <div className="botones maestro-botones">
                <QBoton onClick={imprimir} deshabilitado={!valido || imprimiendo}>
                    Imprimir etiqueta
                </QBoton>
            </div>
        </div>
    );
};
