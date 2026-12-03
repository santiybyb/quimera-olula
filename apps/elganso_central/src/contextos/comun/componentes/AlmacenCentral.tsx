import { AlmacenProps } from "#/almacen/comun/componentes/Almacen.tsx";
import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { AlmacenPlan } from "../../almacen/plan_produccion/componentes/AlmacenPlan.tsx";

/**
 * Almacén en El Ganso (slot `Comun.selector_almacen`): el mismo campo que en los planes de
 * producción, autocompletar contra el servidor y "Ver todos" con los almacenes no obsoletos
 * (primero los de IDL). El desplegable común solo trae la primera página y no muestra
 * almacenes como AWEB.
 */
export const AlmacenCentral = ({ valor, descripcion, nombre, label, deshabilitado, opcional, onChange, evaluarCambio }: AlmacenProps) => {
    const evaluarCambioRef = useRef(evaluarCambio);
    useLayoutEffect(() => {
        evaluarCambioRef.current = evaluarCambio;
    });

    const cambiar = (opcion: { valor: string; descripcion: string } | null) => {
        flushSync(() => onChange?.(opcion, {} as React.ChangeEvent<HTMLElement>));
        evaluarCambioRef.current?.();
    };

    return (
        <AlmacenPlan
            label={label ?? "Almacén"}
            nombre={nombre}
            valor={valor ?? ""}
            descripcion={descripcion}
            deshabilitado={deshabilitado}
            opcional={opcional}
            onChange={cambiar}
        />
    );
};
