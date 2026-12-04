import { QSelect } from "@olula/componentes/atomos/qselect.tsx";
import {
    filtroFechas,
    MetaFiltro,
} from "@olula/componentes/maestro/maestroFiltros/MaestroFiltrosActivoControlado.tsx";
import { ClausulaFiltro } from "@olula/lib/diseño.ts";
import { Cosedor } from "../Cosedor.tsx";
import { rangoAtajoFecha } from "../dominio.ts";

type OpcionFiltro = { valor: string; descripcion: string };

const opcionesEstado: OpcionFiltro[] = [
    { valor: "pendiente", descripcion: "Pendientes" },
    { valor: "recibida", descripcion: "Recibidas" },
    { valor: "", descripcion: "Todas" },
];

const opcionesAlbaranado: OpcionFiltro[] = [
    { valor: "", descripcion: "Todos" },
    { valor: "si", descripcion: "Sí" },
    { valor: "con_albaran", descripcion: "Sí, sin histórico" },
    { valor: "no", descripcion: "No" },
];

/**
 * El filtro de albaranado va contra `situacion_albaran` del servidor
 * (sin_albaran, historico o con_albaran), que distingue los albaranes reales
 * de las unidades marcadas como histórico. "!" es «distinto» en la API.
 */
const clausulasAlbaranado: Record<string, ClausulaFiltro> = {
    si: ["situacion_albaran", "!", "sin_albaran"],
    con_albaran: ["situacion_albaran", "=", "con_albaran"],
    no: ["situacion_albaran", "=", "sin_albaran"],
};

/** Inversa de `clausulasAlbaranado`: la opción del selector para el filtro aplicado. */
const albaranadoDesdeFiltro = (filtro: ClausulaFiltro[]): string => {
    const clausula = filtro.find(([campo]) => campo === "situacion_albaran");
    if (!clausula) return "";
    const opcion = Object.entries(clausulasAlbaranado).find(
        ([, [, operador, valor]]) => operador === clausula[1] && valor === clausula[2]
    );
    return opcion?.[0] ?? "";
};

const describirOpcion = (opciones: OpcionFiltro[]) => (valor: unknown) =>
    opciones.find((o) => o.valor === String(valor))?.descripcion ?? String(valor);

/** Nombres de cosedor elegidos en el panel, para el texto del chip (el filtro solo guarda el id). */
const nombresCosedor = new Map<string, string>();

const filtroFechaCosido = (valor: unknown): ClausulaFiltro | null => {
    // la opción vacía del selector de intervalos llega como "" (filtroFechas generaría "= ''")
    if (valor === "") return null;
    if (typeof valor === "string" && valor.startsWith("@")) {
        const rango = rangoAtajoFecha(valor);
        return rango ? ["fecha_cosido", "<>", rango.join("_")] : null;
    }
    return filtroFechas("fecha_cosido", valor);
};

/**
 * Los campos con `render` no declaran `tipo`, para que el valor llegue intacto
 * al selector (igual que los filtros de entidad de ventas/comun/filtros.tsx).
 */
export const metaFiltroRecepcionCosido: MetaFiltro = {
    fecha_cosido: {
        id: "fecha_cosido",
        label: "Fecha de cosido",
        tipo: "intervalo_fechas",
        filtro: filtroFechaCosido,
    },
    estado: {
        id: "estado",
        label: "Estado",
        filtro: (v) => (v ? ["estado", "=", v as string] : null),
        describir: describirOpcion(opcionesEstado),
        render: (valor, onChange) => (
            <QSelect
                label="Estado"
                nombre="estado"
                valor={(valor as string) ?? ""}
                opciones={opcionesEstado}
                onChange={(o) => onChange(o?.valor ?? "")}
            />
        ),
    },
    cosedor_id: {
        id: "cosedor_id",
        label: "Cosedor",
        filtro: (v) => (v ? ["cosedor_id", "=", v as string] : null),
        describir: (v) => nombresCosedor.get(String(v)) ?? String(v),
        render: (valor, onChange) => (
            <Cosedor
                valor={(valor as string) ?? ""}
                descripcion={nombresCosedor.get(String(valor ?? "")) ?? ""}
                onChange={(opcion) => {
                    if (opcion) nombresCosedor.set(opcion.valor, opcion.descripcion);
                    onChange(opcion?.valor ?? "");
                }}
            />
        ),
    },
    albaranado: {
        id: "albaranado",
        campo: "situacion_albaran",
        label: "Albaranado",
        filtro: (v) => clausulasAlbaranado[v as string] ?? null,
        fromFiltro: albaranadoDesdeFiltro,
        describir: describirOpcion(opcionesAlbaranado),
        render: (valor, onChange) => (
            <QSelect
                label="Albaranado"
                nombre="albaranado"
                valor={(valor as string) ?? ""}
                opciones={opcionesAlbaranado}
                onChange={(o) => onChange(o?.valor ?? "")}
            />
        ),
    },
};
