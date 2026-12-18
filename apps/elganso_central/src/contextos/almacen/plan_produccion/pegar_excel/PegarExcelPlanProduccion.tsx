import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QTextArea } from "@olula/componentes/atomos/qtextarea.tsx";
import { QModal } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { useCallback, useContext, useMemo, useState } from "react";
import {
    aplicarProveedorPegado, FilaResuelta, filasValidas, parsearPegado, ProveedorPegado, proveedoresPorDefecto,
    resolverPegado,
} from "../dominio.ts";
import { getTallasArticulo } from "../infraestructura.ts";
import "./PegarExcelPlanProduccion.css";

type Analisis = { error?: string; filas: FilaResuelta[] };

const nombreProveedor = (p: { id: string; nombre: string | null }) => (p.nombre ? `${p.id} - ${p.nombre}` : p.id);

/**
 * Modal de pegado desde Excel. Emite "pegado_importado" con las filas válidas
 * (la máquina las fusiona en la rejilla en memoria) o "pegado_cancelado".
 *
 * Si la cabecera no tiene proveedor, las líneas toman el proveedor por defecto de los
 * artículos pegados. Si hay varios, se avisa al analizar y se pide cuál usar (por
 * defecto el de la primera línea) y si se incluyen, con ese proveedor, los artículos sin
 * proveedor por defecto o de otro; si no, esos no se importan.
 */
export const PegarExcelPlanProduccion = ({
    publicar,
    proveedorCabecera = null,
}: {
    publicar: EmitirEvento;
    proveedorCabecera?: string | null;
}) => {
    const [texto, setTexto] = useState("");
    const [analisis, setAnalisis] = useState<Analisis | null>(null);
    const [elegido, setElegido] = useState<string | null>(null);
    const [incluirOtros, setIncluirOtros] = useState(false);
    const { intentar } = useContext(ContextoError);

    const proveedores: ProveedorPegado[] = useMemo(
        () => (analisis && !proveedorCabecera ? proveedoresPorDefecto(analisis.filas) : []),
        [analisis, proveedorCabecera]
    );
    const varios = proveedores.length > 1;
    const proveedorElegido = proveedores.find((p) => p.id === elegido) ?? proveedores[0];

    const filas = useMemo(() => {
        if (!analisis) return [];
        if (!proveedorElegido) return analisis.filas;
        // Con un único proveedor por defecto, se asigna a todas las líneas sin preguntar
        return aplicarProveedorPegado(analisis.filas, proveedorElegido, varios ? incluirOtros : true);
    }, [analisis, proveedorElegido, varios, incluirOtros]);

    const analizar = useCallback(async () => {
        const parseo = parsearPegado(texto);
        if (parseo.error) {
            setAnalisis({ error: parseo.error, filas: [] });
            return;
        }
        const referencias = [...new Set(parseo.filas.map((f) => f.referencia))];
        const articulos = await intentar(() => getTallasArticulo(referencias));
        const resueltas = resolverPegado(parseo.filas, articulos);
        setElegido(proveedoresPorDefecto(resueltas)[0]?.id ?? null);
        setIncluirOtros(false);
        setAnalisis({ filas: resueltas });
    }, [texto, intentar]);

    const cambiarTexto = (valor: string) => {
        setTexto(valor);
        setAnalisis(null);
    };

    const validas = filasValidas(filas);
    const erroneas = filas.filter((f) => f.error).length;
    const excluidas = filas.filter((f) => !f.error && f.excluida).length;

    return (
        <QModal
            abierto={true}
            nombre="pegarExcelPlanProduccion"
            titulo="Pegar desde Excel"
            onCerrar={() => publicar("pegado_cancelado")}
        >
            <div className="PegarExcelPlanProduccion">
                <p>
                    Copia en Excel desde la celda «Delivery Date» hasta la última talla, incluyendo la
                    fila de cabecera, y pégala aquí (Ctrl+V).
                </p>
                <QTextArea
                    label="Datos copiados de Excel"
                    nombre="pegado_excel"
                    valor={texto}
                    onChange={cambiarTexto}
                    rows={6}
                />
                <div className="botones maestro-botones">
                    <QBoton variante="borde" onClick={analizar} deshabilitado={texto.trim() === ""}>
                        Analizar
                    </QBoton>
                </div>

                {analisis?.error && <div className="pegado-error-global">{analisis.error}</div>}

                {analisis && !analisis.error && proveedores.length === 1 && (
                    <div className="pegado-proveedor" role="status">
                        Proveedor de las líneas: <strong>{nombreProveedor(proveedores[0])}</strong>, el
                        proveedor por defecto de los artículos.
                    </div>
                )}

                {analisis && !analisis.error && varios && (
                    <fieldset className="pegado-proveedor pegado-proveedor-aviso">
                        <legend>
                            Los artículos tienen {proveedores.length} proveedores por defecto distintos.
                            ¿Cuál se pone a las líneas?
                        </legend>
                        {proveedores.map((p) => (
                            <label key={p.id}>
                                <input
                                    type="radio"
                                    name="proveedor_pegado"
                                    checked={proveedorElegido?.id === p.id}
                                    onChange={() => setElegido(p.id)}
                                />
                                {nombreProveedor(p)} ({p.articulos} {p.articulos === 1 ? "artículo" : "artículos"})
                            </label>
                        ))}
                        <label className="pegado-incluir">
                            <input
                                type="checkbox"
                                checked={incluirOtros}
                                onChange={(e) => setIncluirOtros(e.target.checked)}
                            />
                            Incluir también, con este proveedor, los artículos sin proveedor por defecto o
                            de otro proveedor (si no, no se importan)
                        </label>
                    </fieldset>
                )}

                {analisis && !analisis.error && (
                    <>
                        <div className="pegado-contadores" role="status">
                            <span className="pegado-contador">{filas.length} filas</span>
                            <span className="pegado-contador pegado-ok">{validas.length} válidas</span>
                            <span className={`pegado-contador${erroneas > 0 ? " pegado-ko" : ""}`}>
                                {erroneas} con errores
                            </span>
                            {excluidas > 0 && (
                                <span className="pegado-contador pegado-excluidas">{excluidas} sin incluir</span>
                            )}
                        </div>
                        <div className="pegado-scroll">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Fila</th>
                                        <th>Referencia</th>
                                        <th>Descripción</th>
                                        <th className="pegado-num">Unidades</th>
                                        <th>Delivery Date</th>
                                        <th>Proveedor</th>
                                        <th>Resultado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filas.map((f) => (
                                        <tr
                                            key={f.fila}
                                            className={f.error ? "pegado-erronea" : f.excluida ? "pegado-excluida" : undefined}
                                        >
                                            <td>{f.fila}</td>
                                            <td>{f.referencia}</td>
                                            <td>{f.descripcion || f.articulo?.descripcion}</td>
                                            <td className="pegado-num">{f.unidades}</td>
                                            <td>{f.fechaEntrega ? formatearFechaString(f.fechaEntrega) : "—"}</td>
                                            <td>{f.proveedor?.id ?? f.articulo?.proveedorId ?? "—"}</td>
                                            <td className="pegado-motivo">
                                                {f.error ? `Error: ${f.error}` : f.excluida ?? "OK"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                <div className="botones maestro-botones">
                    <QBoton
                        onClick={() => publicar("pegado_importado", validas)}
                        deshabilitado={validas.length === 0}
                    >
                        {`Importar ${validas.length} filas válidas`}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
