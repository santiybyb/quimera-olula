import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QSelect, QSelectProps } from "@olula/componentes/atomos/qselect.tsx";
import { QAutocompletar } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { etiquetaOpcion, filtrarOpciones, OpcionSelector } from "../dominio.ts";
import { VerTodosOpciones } from "./VerTodosOpciones.tsx";
import "./SelectorConBuscador.css";

const RESULTADOS = 20;

/**
 * En El Ganso, los selectores de maestros (divisa, forma de pago, grupos de IVA…) son un
 * autocompletar por código o descripción con un botón "Ver todos" que abre la rejilla con
 * buscador. Recibe las mismas props que el QSelect al que sustituye (slot
 * `Comun.selector_opciones`) y entrega la opción completa con `onChange`, como él.
 */
export const SelectorConBuscador = (props: QSelectProps) => {
    const { opciones, valor, onChange, evaluarCambio, label, nombre, deshabilitado, soloLectura, opcional } = props;
    const lista = useMemo(() => (opciones as (OpcionSelector | OpcionSelector[])[]).flat(), [opciones]);
    const [viendoTodos, setViendoTodos] = useState(false);

    // Como QSelect: tras aplicar el cambio, evaluarlo con el formulario ya actualizado.
    const evaluarCambioRef = useRef(evaluarCambio);
    useLayoutEffect(() => {
        evaluarCambioRef.current = evaluarCambio;
    });

    if (soloLectura) return <QSelect {...props} />;

    const actual = lista.find((o) => o.valor === valor);
    const conEtiqueta = (o: OpcionSelector) => ({ ...o, descripcionOpcion: etiquetaOpcion(o) });

    const obtenerOpciones = async (texto: string, id?: string) =>
        (id ? lista.filter((o) => o.valor === id) : filtrarOpciones(lista, texto).slice(0, RESULTADOS))
            .map(conEtiqueta);

    const elegir = (opcion: OpcionSelector | null) => {
        // Sin la etiqueta añadida para la lista del autocompletar
        const original = opcion ? lista.find((o) => o.valor === opcion.valor) ?? null : null;
        flushSync(() => onChange?.(original, {} as React.ChangeEvent<HTMLSelectElement>));
        evaluarCambioRef.current?.();
    };

    return (
        <div className="SelectorConBuscador">
            <QAutocompletar
                label={label}
                nombre={nombre}
                valor={valor ?? ""}
                descripcion={actual ? etiquetaOpcion(actual) : ""}
                obtenerOpciones={obtenerOpciones}
                longitudMinima={1}
                deshabilitado={deshabilitado}
                opcional={opcional}
                onChange={(opcion) => elegir(opcion)}
            />
            <QBoton variante="borde" onClick={() => setViendoTodos(true)} deshabilitado={deshabilitado}>
                Ver todos
            </QBoton>
            {viendoTodos && (
                <VerTodosOpciones
                    titulo={label ?? "Elegir"}
                    opciones={lista}
                    actual={valor}
                    onCerrar={() => setViendoTodos(false)}
                    onElegir={(opcion) => {
                        setViendoTodos(false);
                        elegir(opcion);
                    }}
                />
            )}
        </div>
    );
};
