import { getAlmacenes } from "#/almacen/almacen/infraestructura.ts";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QAutocompletar } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { Criteria, Filtro } from "@olula/lib/diseño.ts";
import { useState } from "react";
import { SelectorAlmacenPlan } from "./SelectorAlmacenPlan.tsx";
import "./AlmacenPlan.css";

type OpcionAlmacen = { valor: string; descripcion: string; nombre: string };

const RESULTADOS = 10;

const etiqueta = (codigo: string, nombre: string) => `${codigo} - ${nombre}`;

const buscar = async (filtro: Filtro): Promise<OpcionAlmacen[]> => {
    const criteria: Criteria = { filtro, orden: ["id"], paginacion: { pagina: 1, limite: RESULTADOS } };
    const { datos } = await getAlmacenes(criteria.filtro, criteria.orden, criteria.paginacion);
    return datos.map((a) => ({ valor: a.id, descripcion: etiqueta(a.id, a.nombre), nombre: a.nombre }));
};

/**
 * Almacén destino del plan: autocompletar que busca en el servidor por código o por
 * nombre (hay cientos de almacenes; el desplegable común solo trae la primera página).
 * Muestra "CÓDIGO - Nombre" y devuelve en `descripcion` solo el nombre, que es lo que
 * guarda la cabecera en `nombreAlmacen`.
 *
 * El botón "Ver todos" abre una rejilla con buscador de todos los almacenes no
 * obsoletos (primero los de IDL). Lo elegido ahí se entrega con `onElegir` (para que
 * el formulario lo guarde: p. ej. `form.set`); sin `onElegir`, con `onChange`.
 */
export const AlmacenPlan = ({
    valor,
    descripcion = "",
    nombre = "almacen_id",
    label = "Almacén destino",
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

    const obtenerOpciones = async (texto: string, id?: string): Promise<OpcionAlmacen[]> => {
        if (id) return buscar([["id", "=", id]]);
        if (texto.trim().length < 2) return [];
        const [porCodigo, porNombre] = await Promise.all([
            buscar([["id", "~", texto.trim()]]),
            buscar([["nombre", "~", texto.trim()]]),
        ]);
        const vistos = new Set<string>();
        return [...porCodigo, ...porNombre].filter((o) => !vistos.has(o.valor) && vistos.add(o.valor));
    };

    return (
        <div className="AlmacenPlan">
            <QAutocompletar<OpcionAlmacen>
                label={label}
                nombre={nombre}
                valor={valor}
                descripcion={valor && descripcion ? etiqueta(valor, descripcion) : ""}
                obtenerOpciones={obtenerOpciones}
                autoSeleccion
                onChange={(opcion) => onChange?.(opcion ? { valor: opcion.valor, descripcion: opcion.nombre } : null)}
                {...props}
            />
            <QBoton
                variante="borde"
                onClick={() => setViendoTodos(true)}
                deshabilitado={props.deshabilitado}
            >
                Ver todos
            </QBoton>
            {viendoTodos && (
                <SelectorAlmacenPlan
                    actual={valor}
                    onCerrar={() => setViendoTodos(false)}
                    onElegir={(almacen) => {
                        const opcion = { valor: almacen.id, descripcion: almacen.nombre };
                        setViendoTodos(false);
                        if (onElegir) onElegir(opcion);
                        else onChange?.(opcion);
                    }}
                />
            )}
        </div>
    );
};
