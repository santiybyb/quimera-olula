import { Proveedor } from "#/compras/comun/componentes/proveedor.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useState } from "react";
import "./AlmacenPlan.css";
import { SelectorProveedorPlan } from "./SelectorProveedorPlan.tsx";

/**
 * Proveedor del plan: el autocompletar de proveedores y un botón "Ver todos" que abre
 * una rejilla con buscador de todos, primero los de planes más recientes. Lo elegido ahí
 * se entrega con `onElegir` (p. ej. `form.set`, para que se guarde); sin él, con `onChange`.
 */
export const ProveedorPlanCampo = ({
    valor,
    descripcion = "",
    label = "Proveedor",
    onChange,
    onElegir,
    ...props
}: {
    valor: string;
    descripcion?: string;
    nombre?: string;
    label?: string;
    deshabilitado?: boolean;
    opcional?: boolean;
    onChange?: (opcion: { valor: string; descripcion: string } | null) => void;
    onElegir?: (opcion: { valor: string; descripcion: string }) => void;
}) => {
    const [viendoTodos, setViendoTodos] = useState(false);

    return (
        <div className="AlmacenPlan">
            <Proveedor label={label} valor={valor} descripcion={descripcion} onChange={onChange} {...props} />
            <QBoton variante="borde" onClick={() => setViendoTodos(true)} deshabilitado={props.deshabilitado}>
                Ver todos
            </QBoton>
            {viendoTodos && (
                <SelectorProveedorPlan
                    actual={valor}
                    onCerrar={() => setViendoTodos(false)}
                    onElegir={(proveedor) => {
                        const opcion = { valor: proveedor.id, descripcion: proveedor.nombre };
                        setViendoTodos(false);
                        if (onElegir) onElegir(opcion);
                        else onChange?.(opcion);
                    }}
                />
            )}
        </div>
    );
};
