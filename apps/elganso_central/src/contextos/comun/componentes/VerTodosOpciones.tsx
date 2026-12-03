import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useMemo, useState } from "react";
import { filtrarOpciones, OpcionSelector } from "../dominio.ts";
import "./VerTodosOpciones.css";

/**
 * Rejilla con buscador de todas las opciones de un selector. Al pulsar una (o Intro con un
 * único resultado) la devuelve con `onElegir`.
 */
export const VerTodosOpciones = <T extends OpcionSelector>({
    titulo,
    opciones,
    actual,
    onElegir,
    onCerrar,
}: {
    titulo: string;
    opciones: T[];
    actual?: string;
    onElegir: (opcion: T) => void;
    onCerrar: () => void;
}) => {
    const [texto, setTexto] = useState("");
    const focus = useFocus();
    const visibles = useMemo(() => filtrarOpciones(opciones, texto), [opciones, texto]);

    return (
        <QModal abierto={true} nombre="verTodosOpciones" titulo={titulo} onCerrar={onCerrar}>
            <div className="VerTodosOpciones">
                <QInput
                    label="Buscar por código o descripción"
                    nombre="buscar_opcion"
                    valor={texto}
                    onChange={setTexto}
                    onEnterKeyUp={() => visibles.length === 1 && onElegir(visibles[0])}
                    ref={focus}
                />
                <div className="selector-contador" role="status">
                    {visibles.length} de {opciones.length}
                </div>
                <div className="selector-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Descripción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibles.map((o) => (
                                <tr
                                    key={o.valor}
                                    className={o.valor === actual ? "selector-actual" : undefined}
                                    onClick={() => onElegir(o)}
                                >
                                    <td>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onElegir(o); }}>
                                            {o.valor}
                                        </button>
                                    </td>
                                    <td>{o.descripcion}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </QModal>
    );
};
