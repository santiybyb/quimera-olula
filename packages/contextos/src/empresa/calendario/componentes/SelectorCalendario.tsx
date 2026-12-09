import { QAutocompletar } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { ClausulaFiltro, Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { getCalendarios } from "../infraestructura.js";

interface SelectorCalendarioProps {
    descripcion?: string;
    valor: string;
    nombre?: string;
    label?: string;
    deshabilitado?: boolean;
    /** Calendario que no puede salir en la lista (el propio, al elegir su padre). */
    excluirId?: string;
    onChange: (opcion: { valor: string; descripcion: string } | null) => void;
    // Con "{...uiProps(...)}": evaluarCambio es lo que dispara el auto-guardado al perder el foco.
    evaluarCambio?: () => void;
}

/**
 * Selector con búsqueda de calendario (padre de otro calendario, calendario de una empresa o
 * centro...). Se queda en el módulo hasta que haya un selector común.
 */
export const SelectorCalendario = ({
    descripcion = "",
    valor,
    nombre = "calendario_id",
    label,
    deshabilitado = false,
    excluirId,
    onChange,
    evaluarCambio,
}: SelectorCalendarioProps) => {
    const t = useTEmpresa();

    // El segundo argumento llega cuando hay un id sin descripción que resolver.
    const obtenerOpciones = async (texto: string, id?: string) => {
        const criteria: Criteria = {
            ...criteriaDefecto,
            filtro: (id ? ["id", "=", id] : ["descripcion", "~", texto]) as ClausulaFiltro,
            orden: ["descripcion"],
        };

        const { datos } = await getCalendarios(criteria);

        return datos
            .filter((c) => c.id !== excluirId)
            .map((c) => ({ valor: c.id, descripcion: c.descripcion }));
    };

    return (
        <QAutocompletar
            label={label ?? t("calendario.calendario")}
            nombre={nombre}
            onChange={onChange}
            valor={valor}
            obtenerOpciones={obtenerOpciones}
            descripcion={descripcion}
            deshabilitado={deshabilitado}
            evaluarCambio={evaluarCambio}
        />
    );
};
