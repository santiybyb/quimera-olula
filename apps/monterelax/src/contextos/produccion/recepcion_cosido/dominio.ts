import { ClausulaFiltro, Criteria } from "@olula/lib/diseño.ts";
import {
    AlbaranCosidoGenerado,
    AlbaranCosidoPrevisto,
    ModeloSinTarifa,
    TareaCosido,
} from "./diseño.ts";

/** Filas por página (el listado pide más al hacer scroll). */
export const LIMITE_TAREAS_COSIDO = 100;

/** "2024-01-15" -> "15/01/2024". Vacío si no hay fecha. No usa Date para evitar desfases de zona horaria. */
export const formatearFecha = (fecha: string | null): string => {
    if (!fecha) return "";
    const [anio, mes, dia] = fecha.slice(0, 10).split("-");
    if (!anio || !mes || !dia) return fecha;
    return `${dia}/${mes}/${anio}`;
};

/** La pantalla abre con las unidades pendientes de recibir. */
export const filtroRecepcionCosidoInicial: ClausulaFiltro[] = [["estado", "=", "pendiente"]];

const esClausula = (f: unknown): f is ClausulaFiltro =>
    Array.isArray(f) && typeof f[0] === "string";

/**
 * Una unidad albaranada ya está recibida: si se filtra por albaranadas (con o
 * sin histórico), el estado se fuerza a "recibida" (sustituye al que hubiera,
 * incluido "Todas").
 */
export const ajustarCriteriaRecepcionCosido = (criteria: Criteria): Criteria => {
    const { filtro } = criteria;
    if (!Array.isArray(filtro) || !filtro.every(esClausula)) return criteria;
    const clausulas = filtro as ClausulaFiltro[];
    const albaranado = clausulas.some(
        ([campo, operador, valor]) =>
            (campo === "albaranado" && String(valor) === "true") ||
            (campo === "situacion_albaran" &&
                ((operador === "!" && valor === "sin_albaran") ||
                    (operador === "=" && valor !== "sin_albaran")))
    );
    if (!albaranado) return criteria;
    return {
        ...criteria,
        filtro: [
            ...clausulas.filter(([campo]) => campo !== "estado"),
            ["estado", "=", "recibida"],
        ],
    };
};

/** Sin orden explícito: el servidor ordena por fecha de salida y unidad. */
export const criteriaRecepcionCosidoInicial: Criteria = {
    filtro: filtroRecepcionCosidoInicial,
    orden: [],
    paginacion: { pagina: 1, limite: LIMITE_TAREAS_COSIDO },
};

export const idFilaTareaCosido = (unidadId: string, cosedorId: string): string =>
    `${unidadId}-${cosedorId}`;

export type ResultadoValidacionAlbaran =
    | { valido: true; albaranes: AlbaranCosidoPrevisto[] }
    | { valido: false; error: string };

const claveModelo = (g: ModeloSinTarifa) => `${g.modelo}|${g.configuracion ?? ""}`;

/** Unidades sin tarifa agrupadas por modelo y configuración, ordenadas. */
const agruparSinTarifa = (tareas: TareaCosido[]): ModeloSinTarifa[] => {
    const grupos = new Map<string, ModeloSinTarifa>();
    for (const t of tareas) {
        const clave = `${t.modelo}|${t.configuracion ?? ""}`;
        const grupo = grupos.get(clave) ?? { modelo: t.modelo, configuracion: t.configuracion, unidades: [] };
        if (!grupo.unidades.includes(t.unidadId)) grupo.unidades.push(t.unidadId);
        grupos.set(clave, grupo);
    }
    return [...grupos.values()]
        .map((g) => ({ ...g, unidades: [...g.unidades].sort() }))
        .sort((a, b) => claveModelo(a).localeCompare(claveModelo(b)));
};

/**
 * Albaranes de cosido que saldrían de la selección: uno por cosedor y su
 * proveedor, ordenados por cosedor, con su importe según la tarifa del
 * proveedor y las unidades que no tienen tarifa. Error si no hay nada
 * seleccionado.
 */
export const validarSeleccionAlbaran = (
    seleccionadas: string[],
    tareas: TareaCosido[]
): ResultadoValidacionAlbaran => {
    const elegidas = tareas.filter((t) => seleccionadas.includes(t.id) && puedeAlbaranarse(t));
    if (elegidas.length === 0) {
        return { valido: false, error: "No hay unidades seleccionadas" };
    }
    const grupos = new Map<string, TareaCosido[]>();
    for (const t of elegidas) {
        const clave = `${t.cosedorId}|${t.proveedorId ?? ""}`;
        const grupo = grupos.get(clave) ?? [];
        if (!grupo.some((g) => g.unidadId === t.unidadId)) grupo.push(t);
        grupos.set(clave, grupo);
    }
    const albaranes = [...grupos.values()]
        .map(([primera, ...resto]): AlbaranCosidoPrevisto => {
            const filas = [primera, ...resto];
            return {
                cosedorId: primera.cosedorId,
                cosedor: primera.cosedor,
                proveedorId: primera.proveedorId,
                proveedor: primera.proveedor,
                unidades: filas.map((t) => t.unidadId).sort(),
                importe: filas.reduce((total, t) => total + (t.precioCosido ?? 0), 0),
                sinTarifa:
                    primera.proveedorId === null
                        ? []
                        : agruparSinTarifa(filas.filter((t) => t.precioCosido === null)),
            };
        })
        .sort((a, b) => a.cosedor.localeCompare(b.cosedor));
    return { valido: true, albaranes };
};

/**
 * Solo se genera albarán para los cosedores con proveedor asociado y si todas
 * sus unidades tienen tarifa de cosido (sin precio no se puede albaranar).
 */
export const seGeneraAlbaran = (a: AlbaranCosidoPrevisto): boolean =>
    a.proveedorId !== null && a.sinTarifa.length === 0;

/** Con proveedor pero con alguna unidad sin tarifa: se informa y no se genera. */
export const faltaTarifa = (a: AlbaranCosidoPrevisto): boolean =>
    a.proveedorId !== null && a.sinTarifa.length > 0;

/** Total de importe de los albaranes del resumen. */
export const importeAlbaranes = (albaranes: AlbaranCosidoPrevisto[]): number =>
    albaranes.reduce((total, a) => total + a.importe, 0);

/** Total de unidades del resumen (una unidad con dos cosedores cuenta en cada albarán). */
export const totalUnidadesAlbaranes = (albaranes: AlbaranCosidoPrevisto[]): number =>
    albaranes.reduce((total, a) => total + a.unidades.length, 0);

const isoLocal = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const desplazarDias = (d: Date, dias: number) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias);

/**
 * Rango [desde, hasta] ("YYYY-MM-DD") de un atajo de QDateInterval ("@esta-semana"…).
 * El servidor no interpreta los atajos, así que se resuelven aquí. Semanas de lunes a domingo.
 */
export const rangoAtajoFecha = (atajo: string, hoy: Date = new Date()): [string, string] | null => {
    const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const dia = (n: number): [string, string] => {
        const d = isoLocal(desplazarDias(base, n));
        return [d, d];
    };
    const semana = (n: number): [string, string] => {
        const lunes = desplazarDias(base, -((base.getDay() + 6) % 7) + 7 * n);
        return [isoLocal(lunes), isoLocal(desplazarDias(lunes, 6))];
    };
    const mes = (n: number): [string, string] => [
        isoLocal(new Date(base.getFullYear(), base.getMonth() + n, 1)),
        isoLocal(new Date(base.getFullYear(), base.getMonth() + n + 1, 0)),
    ];
    const anyo = (n: number): [string, string] => [
        `${base.getFullYear() + n}-01-01`,
        `${base.getFullYear() + n}-12-31`,
    ];
    const rangos: Record<string, () => [string, string]> = {
        "@hoy": () => dia(0),
        "@ayer": () => dia(-1),
        "@mañana": () => dia(1),
        "@esta-semana": () => semana(0),
        "@semana-anterior": () => semana(-1),
        "@semana-siguiente": () => semana(1),
        "@este-mes": () => mes(0),
        "@mes-anterior": () => mes(-1),
        "@mes-siguiente": () => mes(1),
        "@este-año": () => anyo(0),
        "@año-anterior": () => anyo(-1),
        "@año-siguiente": () => anyo(1),
    };
    return rangos[atajo]?.() ?? null;
};

export const puedeRecibirse = (t: TareaCosido): boolean => t.estado === "pendiente";

/** Solo se albarana el cosido ya recibido y que no tenga albarán. */
export const puedeAlbaranarse = (t: TareaCosido): boolean =>
    t.estado === "recibida" && !t.albaranado;

/** Alguna fila seleccionada ya tiene albarán: no se puede generar. */
export const seleccionConAlbaranadas = (seleccionadas: string[], tareas: TareaCosido[]): boolean =>
    tareas.some((t) => t.albaranado && seleccionadas.includes(t.id));

export const mensajeAlbaranesGenerados = (albaranes: AlbaranCosidoGenerado[]): string =>
    albaranes.length === 1
        ? `Generado el albarán ${albaranes[0].codigo}`
        : `Generados ${albaranes.length} albaranes: ${albaranes.map((a) => a.codigo).join(", ")}`;

export const mensajeTareasTerminadas = (id: string): string =>
    `Tareas de unidad ${id} terminadas correctamente`;
