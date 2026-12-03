import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useContext, useEffect, useMemo, useState } from "react";
import { AlmacenDestino } from "../diseño.ts";
import { filtrarAlmacenes } from "../dominio.ts";
import { getAlmacenesDestino } from "../infraestructura.ts";
import "./SelectorAlmacenPlan.css";

/**
 * Rejilla con buscador de todos los almacenes no obsoletos, primero los asignados de
 * IDL. Al pulsar uno (o Intro con un único resultado) lo devuelve con `onElegir`.
 */
export const SelectorAlmacenPlan = ({
    actual,
    onElegir,
    onCerrar,
}: {
    actual?: string;
    onElegir: (almacen: AlmacenDestino) => void;
    onCerrar: () => void;
}) => {
    const { intentar } = useContext(ContextoError);
    const [almacenes, setAlmacenes] = useState<AlmacenDestino[] | null>(null);
    const [texto, setTexto] = useState("");
    const focus = useFocus();

    useEffect(() => {
        intentar(async () => setAlmacenes(await getAlmacenesDestino()))
            .catch(() => undefined)
            .finally(() => setAlmacenes((previos) => previos ?? []));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visibles = useMemo(() => filtrarAlmacenes(almacenes ?? [], texto), [almacenes, texto]);
    const numeroIdl = visibles.filter((a) => a.codigoIdl).length;

    const elegirUnico = () => {
        if (visibles.length === 1) onElegir(visibles[0]);
    };

    return (
        <QModal abierto={true} nombre="selectorAlmacenPlan" titulo="Almacén destino" onCerrar={onCerrar}>
            <div className="SelectorAlmacenPlan">
                <QInput
                    label="Buscar por código, nombre o IDL"
                    nombre="buscar_almacen"
                    valor={texto}
                    onChange={setTexto}
                    onEnterKeyUp={elegirUnico}
                    ref={focus}
                />
                <div className="selector-contador" role="status">
                    {almacenes === null
                        ? "Cargando almacenes…"
                        : `${visibles.length} almacenes${numeroIdl > 0 ? ` (${numeroIdl} de IDL)` : ""}`}
                </div>
                <div className="selector-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>IDL</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibles.map((a) => (
                                <tr
                                    key={a.id}
                                    className={[
                                        a.codigoIdl ? "selector-idl" : "",
                                        a.id === actual ? "selector-actual" : "",
                                    ].join(" ").trim() || undefined}
                                    onClick={() => onElegir(a)}
                                >
                                    <td>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onElegir(a); }}>
                                            {a.id}
                                        </button>
                                    </td>
                                    <td>{a.nombre}</td>
                                    <td>{a.codigoIdl ? `${a.codigoIdl} · ${a.nombreIdl ?? ""}` : ""}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </QModal>
    );
};
