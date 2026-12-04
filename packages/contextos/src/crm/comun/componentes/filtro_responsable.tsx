import { Agente } from "#/ventas/comun/componentes/agente.tsx";
import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import { MetaFiltro } from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.js";
import { ClausulaFiltro } from "@olula/lib/diseño.ts";
import { puede } from "@olula/lib/dominio.js";
import { tCrm } from "../../i18n/index.ts";

export const REGLA_TODOS_LOS_AGENTES = "crm.ver_todos_los_agentes";

const TODOS = "todos";

const OPCIONES_RESPONSABLE = [
    { valor: TODOS, get descripcion() { return tCrm("responsable.todos"); } },
    { valor: "mios", get descripcion() { return tCrm("responsable.mios"); } },
    { valor: "otros", get descripcion() { return tCrm("responsable.otros"); } },
];

export const filtroResponsableMios = ["responsable", "=", "mios"] as ClausulaFiltro;

export const filtroResponsablePorDefecto = (): ClausulaFiltro[] =>
    puede(REGLA_TODOS_LOS_AGENTES) ? [filtroResponsableMios] : [];

export const filtrosResponsable = (): MetaFiltro => {
    if (!puede(REGLA_TODOS_LOS_AGENTES)) return {};

    return {
        responsable: {
            id: "responsable",
            get label() { return tCrm("responsable.responsable"); },
            filtro: (valor) => (valor && valor !== TODOS ? ["responsable", "=", valor as string] : null),
            render: (valor, onChange) => (
                <QSelect
                    label={tCrm("responsable.responsable")}
                    nombre="responsable"
                    valor={(valor as string) ?? ""}
                    onChange={(opcion) => onChange(opcion?.valor ?? "")}
                    opciones={OPCIONES_RESPONSABLE}
                    placeholder={tCrm("responsable.todos")}
                />
            ),
        },
        agente: {
            id: "agente",
            get label() { return tCrm("responsable.agente"); },
            filtro: (valor) => (valor ? ["agente", "=", valor as string] : null),
            render: (valor, onChange) => (
                <Agente
                    nombre="agente"
                    label={tCrm("responsable.agente")}
                    valor={(valor as string) ?? ""}
                    onChange={(opcion) => onChange(opcion?.valor ?? "")}
                />
            ),
        },
    };
};
