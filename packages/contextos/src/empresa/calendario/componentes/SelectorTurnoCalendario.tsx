import { QAutocompletar } from "@olula/componentes/moleculas/qautocompletar.tsx";
import { ClausulaFiltro, Criteria } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { useTEmpresa } from "#/empresa/i18n/index.ts";
import { getTurnosCalendario } from "../infraestructura.js";

interface SelectorTurnoCalendarioProps {
    descripcion?: string;
    valor: string;
    nombre?: string;
    label?: string;
    deshabilitado?: boolean;
    onChange: (opcion: { valor: string; descripcion: string } | null) => void;
    evaluarCambio?: () => void;
}

/**
 * Selector con búsqueda del turno de un día especial. Lo necesita el calendario y no hay
 * selector común de turnos: lee `/empresa/turno` directamente.
 */
export const SelectorTurnoCalendario = ({
    descripcion = "",
    valor,
    nombre = "turno_id",
    label,
    deshabilitado = false,
    onChange,
    evaluarCambio,
}: SelectorTurnoCalendarioProps) => {
    const t = useTEmpresa();

    const obtenerOpciones = async (texto: string, id?: string) => {
        const criteria: Criteria = {
            ...criteriaDefecto,
            filtro: (id ? ["id", "=", id] : ["descripcion", "~", texto]) as ClausulaFiltro,
            orden: ["descripcion"],
        };

        const { datos } = await getTurnosCalendario(criteria);

        return datos.map((turno) => ({ valor: turno.id, descripcion: turno.descripcion }));
    };

    return (
        <QAutocompletar
            label={label ?? t("calendario.turno")}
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
