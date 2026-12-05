import { MetaTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { ListadoSemiControlado } from "@olula/componentes/maestro/ListadoSemiControlado.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.js";
import { tEmpresa } from "#/empresa/i18n/index.ts";
import { DiaCalendario } from "../../diseño.js";
import { descripcionTurno } from "../../dominio.js";

export const DiasLista = ({
    dias,
    seleccionado,
    turnos,
    publicar,
}: {
    dias: DiaCalendario[];
    seleccionado?: string;
    turnos: Record<string, string>;
    publicar: EmitirEvento;
}) => {
    return (
        <ListadoSemiControlado
            metaTabla={getMetaTablaDias(turnos)}
            entidades={dias}
            totalEntidades={dias.length}
            cargando={false}
            seleccionada={dias.find((d) => d.id === seleccionado) ?? null}
            onSeleccion={(dia: DiaCalendario) => publicar("dia_seleccionado", dia)}
            criteriaInicial={criteriaDefecto}
            onCriteriaChanged={() => null}
            modo="tabla"
        />
    );
};

const getMetaTablaDias = (turnos: Record<string, string>): MetaTabla<DiaCalendario> => [
    { id: "fecha", get cabecera() { return tEmpresa("calendario.fecha"); } },
    {
        id: "tipo",
        get cabecera() { return tEmpresa("calendario.tipoDia"); },
        render: (d: DiaCalendario) => tEmpresa(`calendario.tiposDia.${d.tipo}`),
    },
    { id: "descripcion", get cabecera() { return tEmpresa("calendario.descripcion"); } },
    {
        id: "turnoId",
        get cabecera() { return tEmpresa("calendario.turno"); },
        render: (d: DiaCalendario) => descripcionTurno(turnos, d.turnoId),
    },
    {
        id: "heredado",
        get cabecera() { return tEmpresa("calendario.origen"); },
        render: (d: DiaCalendario) =>
            d.heredado ? tEmpresa("calendario.heredado") : tEmpresa("calendario.propio"),
    },
];
