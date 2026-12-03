import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { QModal } from "@olula/componentes/index.js";
import { ContextoError } from "@olula/lib/contexto.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { useFocus } from "@olula/lib/useFocus.ts";
import { useContext, useEffect, useMemo, useState } from "react";
import { ProveedorPlan } from "../diseño.ts";
import { filtrarProveedores, MAXIMO_FILAS_SELECTOR } from "../dominio.ts";
import { getProveedoresPlan } from "../infraestructura.ts";
import "./SelectorAlmacenPlan.css";

/**
 * Rejilla con buscador de todos los proveedores (no dados de baja), primero los que
 * han tenido planes de producción más recientes. Al pulsar uno (o Intro con un único
 * resultado) lo devuelve con `onElegir`.
 */
export const SelectorProveedorPlan = ({
    actual,
    onElegir,
    onCerrar,
}: {
    actual?: string | null;
    onElegir: (proveedor: ProveedorPlan) => void;
    onCerrar: () => void;
}) => {
    const { intentar } = useContext(ContextoError);
    const [proveedores, setProveedores] = useState<ProveedorPlan[] | null>(null);
    const [texto, setTexto] = useState("");
    const focus = useFocus();

    useEffect(() => {
        intentar(async () => setProveedores(await getProveedoresPlan()))
            .catch(() => undefined)
            .finally(() => setProveedores((previos) => previos ?? []));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtrados = useMemo(() => filtrarProveedores(proveedores ?? [], texto), [proveedores, texto]);
    const visibles = filtrados.slice(0, MAXIMO_FILAS_SELECTOR);

    const elegirUnico = () => {
        if (filtrados.length === 1) onElegir(filtrados[0]);
    };

    const contador = () => {
        if (proveedores === null) return "Cargando proveedores…";
        if (filtrados.length > visibles.length) {
            return `${filtrados.length} proveedores: se muestran los ${visibles.length} primeros, busca para ver el resto`;
        }
        return `${filtrados.length} proveedores`;
    };

    return (
        <QModal abierto={true} nombre="selectorProveedorPlan" titulo="Proveedor" onCerrar={onCerrar}>
            <div className="SelectorAlmacenPlan">
                <QInput
                    label="Buscar por código o nombre"
                    nombre="buscar_proveedor"
                    valor={texto}
                    onChange={setTexto}
                    onEnterKeyUp={elegirUnico}
                    ref={focus}
                />
                <div className="selector-contador" role="status">{contador()}</div>
                <div className="selector-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Último plan</th>
                                <th className="selector-num">Planes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibles.map((p) => (
                                <tr
                                    key={p.id}
                                    className={p.id === actual ? "selector-actual" : undefined}
                                    onClick={() => onElegir(p)}
                                >
                                    <td>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onElegir(p); }}>
                                            {p.id}
                                        </button>
                                    </td>
                                    <td>{p.nombre}</td>
                                    <td>{p.ultimoPlan ? formatearFechaString(p.ultimoPlan) : ""}</td>
                                    <td className="selector-num">{p.planes || ""}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </QModal>
    );
};
