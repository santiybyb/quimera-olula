import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { useEffect, useMemo, useState } from "react";
import { DestinoLineas, LineaPlanProduccion } from "../../diseño.ts";
import {
    CANTIDAD_DEFECTO, cantidadTalla, columnasTalla, referenciasSinPedido, totalColumna, totalGeneral, totalLinea, urlPedidoProveedor,
} from "../../dominio.ts";
import { getSiguienteReferencia } from "../../infraestructura.ts";
import "./RejillaPlanProduccion.css";

/**
 * Orquestador de la rejilla: barra de acciones, alta de línea por referencia y
 * tabla editable. Edita la copia en memoria; "Guardar rejilla" envía todas las
 * líneas al servidor. "Crear pedido de proveedor" pide las filas que aún no tienen
 * pedido o, con la multiselección ("Seleccionar") activa, solo las marcadas.
 *
 * Al añadir una referencia su cantidad (100 por defecto) se reparte entre sus tallas
 * según su escandallo propio o, si no lo tiene, a partes iguales.
 *
 * Al añadir referencias se propone la siguiente a la última de la rejilla según su
 * numeración: sale como texto de ayuda y se añade con Intro sin escribir nada.
 */
export const RejillaPlanProduccion = ({
    rejilla,
    modificada,
    destino,
    publicar,
}: {
    rejilla: LineaPlanProduccion[];
    modificada: boolean;
    /** Proveedor, almacén y fecha de entrega de la cabecera: los heredan las líneas que se añaden. */
    destino: DestinoLineas;
    publicar: EmitirEvento;
}) => {
    const [referencia, setReferencia] = useState("");
    const [cantidad, setCantidad] = useState(String(CANTIDAD_DEFECTO));
    const sugerencia = useSiguienteReferencia(rejilla.at(-1)?.referencia);
    const [seleccionando, setSeleccionando] = useState(false);
    const [seleccion, setSeleccion] = useState<string[]>([]);

    // Descarta de la selección las referencias que ya no están en la rejilla
    const seleccionadas = useMemo(
        () => seleccion.filter((r) => rejilla.some((l) => l.referencia === r)),
        [seleccion, rejilla]
    );

    // Avisa al cerrar o recargar la pestaña con cambios sin guardar
    useEffect(() => {
        if (!modificada) return;
        const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", avisar);
        return () => window.removeEventListener("beforeunload", avisar);
    }, [modificada]);

    // Crear pedido: las filas marcadas o, sin selección, las que aún no tienen pedido
    const aPedir = seleccionando ? seleccionadas : referenciasSinPedido(rejilla);

    const cantidadNumerica = Math.max(0, Math.trunc(Number(cantidad) || 0));

    const anadir = async () => {
        const nueva = referencia.trim() || sugerencia;
        if (!nueva) return;
        await publicar("linea_anadida_solicitada", { referencia: nueva, cantidad: cantidadNumerica, destino });
        setReferencia("");
    };

    const alternarSeleccion = () => {
        setSeleccionando(!seleccionando);
        setSeleccion([]);
    };

    const quitarSeleccionadas = async () => {
        if (seleccionadas.length === 0) return;
        await publicar("lineas_quitadas", seleccionadas);
        setSeleccion([]);
    };

    return (
        <div className="RejillaPlanProduccion">
            <div className="rejilla-barra">
                <div className="rejilla-grupo rejilla-nueva">
                    <div className="rejilla-alta">
                        <div className="rejilla-referencia">
                            <QInput
                                label="Añadir referencia"
                                nombre="nueva_referencia"
                                valor={referencia}
                                onChange={setReferencia}
                                onEnterKeyUp={anadir}
                                placeholder={sugerencia ?? undefined}
                            />
                        </div>
                        <div className="rejilla-cantidad">
                            <QInput
                                label="Cantidad"
                                nombre="nueva_cantidad"
                                tipo="entero"
                                valor={cantidad}
                                onChange={setCantidad}
                                onEnterKeyUp={anadir}
                            />
                        </div>
                    </div>
                    <QBoton variante="borde" onClick={anadir} deshabilitado={!referencia.trim() && !sugerencia}>
                        Añadir
                    </QBoton>
                    <QBoton variante="borde" onClick={() => publicar("pegar_excel_solicitado")}>
                        Pegar desde Excel
                    </QBoton>
                </div>
                <div className="rejilla-grupo rejilla-seleccion">
                    <QBoton
                        onClick={() => publicar("crear_pedido_solicitado", aPedir)}
                        deshabilitado={aPedir.length === 0}
                    >
                        {seleccionando
                            ? `Crear pedido (${seleccionadas.length})`
                            : "Crear pedido de proveedor"}
                    </QBoton>
                    <QBoton
                        variante={seleccionando ? "solido" : "borde"}
                        onClick={alternarSeleccion}
                        deshabilitado={rejilla.length === 0 && !seleccionando}
                    >
                        {seleccionando ? "Ocultar selección" : "Seleccionar"}
                    </QBoton>
                    {seleccionando && (
                        <>
                            <QBoton
                                variante="borde"
                                advertencia
                                onClick={quitarSeleccionadas}
                                deshabilitado={seleccionadas.length === 0}
                            >
                                Eliminar seleccionados ({seleccionadas.length})
                            </QBoton>
                        </>
                    )}
                </div>
                <div className="rejilla-grupo rejilla-guardado">
                    {modificada && (
                        <span className="rejilla-aviso" role="status">
                            Cambios sin guardar
                        </span>
                    )}
                    <QBoton
                        variante="borde"
                        onClick={() => publicar("rejilla_descartada")}
                        deshabilitado={!modificada}
                    >
                        Descartar cambios
                    </QBoton>
                    <QBoton
                        onClick={() => publicar("rejilla_guardada_solicitada")}
                        deshabilitado={!modificada}
                    >
                        Guardar rejilla
                    </QBoton>
                </div>
            </div>

            <TablaRejilla
                rejilla={rejilla}
                publicar={publicar}
                seleccion={seleccionando ? seleccionadas : undefined}
                setSeleccion={setSeleccion}
            />
        </div>
    );
};

const TablaRejilla = ({
    rejilla,
    publicar,
    seleccion,
    setSeleccion,
}: {
    rejilla: LineaPlanProduccion[];
    publicar: EmitirEvento;
    /** Referencias seleccionadas; `undefined` si la multiselección está desactivada. */
    seleccion?: string[];
    setSeleccion: (seleccion: string[]) => void;
}) => {
    const columnas = columnasTalla(rejilla);
    const seleccionando = seleccion !== undefined;
    const todas = seleccionando && rejilla.length > 0 && seleccion.length === rejilla.length;
    const algunas = seleccionando && seleccion.length > 0 && !todas;

    const marcarTodas = () => setSeleccion(todas ? [] : rejilla.map((l) => l.referencia));
    const marcar = (referencia: string) =>
        setSeleccion(
            seleccion?.includes(referencia)
                ? seleccion.filter((r) => r !== referencia)
                : [...(seleccion ?? []), referencia]
        );

    const cambiar = (indice: number, talla: string, texto: string) => {
        if (!/^\d*$/.test(texto)) return;
        publicar("cantidad_cambiada", { indice, talla, cantidad: texto === "" ? 0 : parseInt(texto, 10) });
    };

    return (
        <div className="rejilla-scroll">
            <table className={seleccionando ? "rejilla-con-seleccion" : undefined}>
                <thead>
                    <tr>
                        {seleccionando && (
                            <th className="rejilla-check">
                                <input
                                    type="checkbox"
                                    aria-label="Seleccionar todas las filas"
                                    checked={todas}
                                    ref={(el) => { if (el) el.indeterminate = algunas; }}
                                    onChange={marcarTodas}
                                />
                            </th>
                        )}
                        <th className="rejilla-ref">Referencia</th>
                        <th className="rejilla-desc">Descripción</th>
                        <th className="rejilla-pedido">Pedido</th>
                        <th className="rejilla-fecha">F. entrega</th>
                        {columnas.map((c) => (
                            <th key={c.talla} className="rejilla-talla" title={c.descripcion}>{c.talla}</th>
                        ))}
                        <th className="rejilla-total">Total</th>
                        <th className="rejilla-accion"><span className="rejilla-solo-lector">Acciones</span></th>
                    </tr>
                </thead>
                <tbody>
                    {rejilla.map((linea, indice) => (
                        <tr
                            key={linea.id ?? `nueva-${linea.referencia}`}
                            className={seleccion?.includes(linea.referencia) ? "rejilla-seleccionada" : undefined}
                        >
                            {seleccionando && (
                                <td className="rejilla-check">
                                    <input
                                        type="checkbox"
                                        aria-label={`Seleccionar ${linea.referencia}`}
                                        checked={seleccion.includes(linea.referencia)}
                                        onChange={() => marcar(linea.referencia)}
                                    />
                                </td>
                            )}
                            <td className="rejilla-ref">{linea.referencia}</td>
                            <td className="rejilla-desc" title={linea.descripcion}>{linea.descripcion}</td>
                            <td className="rejilla-pedido">
                                {linea.pedidoId && (
                                    <a
                                        href={urlPedidoProveedor(linea.pedidoId)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title="Ver el pedido de proveedor (se abre en otra pestaña)"
                                    >
                                        {linea.codigoPedido}
                                    </a>
                                )}
                            </td>
                            <td className="rejilla-fecha">
                                {linea.fechaEntrega ? formatearFechaString(linea.fechaEntrega) : ""}
                            </td>
                            {columnas.map((c) => {
                                const cantidad = cantidadTalla(linea, c.talla);
                                return cantidad === undefined ? (
                                    <td
                                        key={c.talla}
                                        className="rejilla-sin-talla"
                                        title={`${linea.referencia} no tiene talla ${c.talla}`}
                                    />
                                ) : (
                                    <td key={c.talla} className="rejilla-numero">
                                        <input
                                            className="rejilla-celda"
                                            inputMode="numeric"
                                            placeholder="0"
                                            aria-label={`${linea.referencia} ${c.talla}`}
                                            value={cantidad === 0 ? "" : String(cantidad)}
                                            onChange={(e) => cambiar(indice, c.talla, e.target.value)}
                                        />
                                    </td>
                                );
                            })}
                            <td className="rejilla-total">{totalLinea(linea)}</td>
                            <td className="rejilla-accion">
                                <QBoton
                                    tamaño="pequeño"
                                    variante="texto"
                                    advertencia
                                    onClick={() => publicar("linea_quitada", indice)}
                                >
                                    Quitar
                                </QBoton>
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        {seleccionando && <td className="rejilla-check"></td>}
                        <td className="rejilla-ref" colSpan={4}>Total</td>
                        {columnas.map((c) => (
                            <td key={c.talla} className="rejilla-numero">{totalColumna(rejilla, c.talla)}</td>
                        ))}
                        <td className="rejilla-total">{totalGeneral(rejilla)}</td>
                        <td className="rejilla-accion"></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
};

/** Siguiente referencia existente a `ultima` según su numeración (null si no hay). */
const useSiguienteReferencia = (ultima: string | undefined): string | null => {
    const [sugerencia, setSugerencia] = useState<{ de: string; siguiente: string | null } | null>(null);

    useEffect(() => {
        if (!ultima) return;
        let vigente = true;
        getSiguienteReferencia(ultima)
            .then((siguiente) => { if (vigente) setSugerencia({ de: ultima, siguiente }); })
            .catch(() => { if (vigente) setSugerencia({ de: ultima, siguiente: null }); });
        return () => { vigente = false; };
    }, [ultima]);

    return ultima && sugerencia?.de === ultima ? sugerencia.siguiente : null;
};
