import { MetaModelo } from "@olula/lib/dominio.js";
import {
    AmbitoCalendario,
    CabeceraCalendario,
    CalendarioConDias,
    CopiaDiasCalendario,
    DiaCalendario,
    EdicionDiaCalendario,
    ItemCalendario,
    NuevoCalendario,
    NuevoDiaCalendario,
    TipoDiaCalendario,
} from "./diseño.js";

export const ambitosCalendario: AmbitoCalendario[] = ["NACIONAL", "AUTONOMICO", "LOCAL", "EMPRESA"];

export const tiposDiaCalendario: TipoDiaCalendario[] = ["FESTIVO", "ESPECIAL"];

/** Días de la semana ISO: 1 = lunes ... 7 = domingo. */
export const diasSemana = [1, 2, 3, 4, 5, 6, 7] as const;

/** Clave de i18n (`calendario.diasSemana.<clave>`) de cada día de la semana ISO. */
export const claveDiaSemana = {
    1: "lunes",
    2: "martes",
    3: "miercoles",
    4: "jueves",
    5: "viernes",
    6: "sabado",
    7: "domingo",
} as const;

// ---------------------------------------------------------------------------
// Metadatos de formularios
// ---------------------------------------------------------------------------

export const metaCabeceraCalendario: MetaModelo<CabeceraCalendario> = {
    campos: {
        descripcion: { requerido: true },
        ambito: { requerido: true },
        padreId: { requerido: false },
    },
};

export const nuevoCalendarioVacio: NuevoCalendario = {
    descripcion: "",
    ambito: "EMPRESA",
    padreId: "",
    padreDescripcion: "",
    empresaId: "",
    empresaDescripcion: "",
    diasSemanaLaborables: null,
};

export const metaNuevoCalendario: MetaModelo<NuevoCalendario> = {
    campos: {
        descripcion: { requerido: true },
        ambito: { requerido: true },
        padreId: { requerido: false },
        empresaId: { requerido: false },
    },
};

/** Un especial necesita turno (con qué turno se trabaja ese día) y un festivo no puede tenerlo. */
export const validarDiaCalendario = (dia: { tipo: TipoDiaCalendario; turnoId: string }): boolean =>
    dia.tipo === "ESPECIAL" ? dia.turnoId.length > 0 : dia.turnoId.length === 0;

const alCambiarDia = <T extends { tipo: TipoDiaCalendario; turnoId: string; turnoDescripcion: string }>(
    modelo: T,
    campo: string,
): T =>
    campo === "tipo" && modelo.tipo === "FESTIVO"
        ? { ...modelo, turnoId: "", turnoDescripcion: "" }
        : modelo;

export const nuevoDiaVacio = (fecha = ""): NuevoDiaCalendario => ({
    fecha,
    tipo: "FESTIVO",
    descripcion: "",
    turnoId: "",
    turnoDescripcion: "",
});

/**
 * Datos iniciales del alta de un día para una fecha. Si se parte de un día heredado
 * se copian sus datos: el nuevo día propio lo anula y suele cambiar poco.
 */
export const nuevoDiaDesde = (fecha: string, base?: DiaCalendario): NuevoDiaCalendario =>
    base
        ? {
            fecha,
            tipo: base.tipo,
            descripcion: base.descripcion,
            turnoId: base.turnoId,
            turnoDescripcion: "",
        }
        : nuevoDiaVacio(fecha);

export const metaNuevoDiaCalendario: MetaModelo<NuevoDiaCalendario> = {
    campos: {
        fecha: { requerido: true },
        tipo: { requerido: true },
        descripcion: { requerido: true },
        turnoId: { requerido: (m) => m.tipo === "ESPECIAL" },
    },
    validacion: validarDiaCalendario,
    onChange: (modelo, campo) => alCambiarDia(modelo, campo),
};

export const metaEdicionDiaCalendario: MetaModelo<EdicionDiaCalendario> = {
    campos: {
        tipo: { requerido: true },
        descripcion: { requerido: true },
        turnoId: { requerido: (m) => m.tipo === "ESPECIAL" },
    },
    validacion: validarDiaCalendario,
    onChange: (modelo, campo) => alCambiarDia(modelo, campo),
};

export const descripcionTurno = (turnos: Record<string, string>, turnoId: string): string =>
    turnoId ? turnos[turnoId] ?? turnoId : "";

export const edicionDeDia = (dia: DiaCalendario, turnos: Record<string, string>): EdicionDiaCalendario => ({
    tipo: dia.tipo,
    descripcion: dia.descripcion,
    turnoId: dia.turnoId,
    turnoDescripcion: descripcionTurno(turnos, dia.turnoId),
});

export const validarCopiaDias = (copia: CopiaDiasCalendario): boolean =>
    Number.isInteger(copia.anioOrigen)
    && Number.isInteger(copia.anioDestino)
    && copia.anioOrigen >= 1900
    && copia.anioDestino >= 1900
    && copia.anioOrigen !== copia.anioDestino;

export const nuevaCopiaDias = (anioDestino: number): CopiaDiasCalendario => ({
    anioOrigen: anioDestino - 1,
    anioDestino,
});

export const metaCopiaDias: MetaModelo<CopiaDiasCalendario> = {
    campos: {
        anioOrigen: { requerido: true, tipo: "entero" },
        anioDestino: { requerido: true, tipo: "entero" },
    },
    validacion: validarCopiaDias,
};

// ---------------------------------------------------------------------------
// Cabecera
// ---------------------------------------------------------------------------

export const cabeceraDe = (c: CalendarioConDias): CabeceraCalendario => ({
    id: c.id,
    descripcion: c.descripcion,
    ambito: c.ambito,
    padreId: c.padreId,
    padreDescripcion: c.padreDescripcion,
    empresaId: c.empresaId,
});

export const itemDe = (c: CalendarioConDias): ItemCalendario => ({
    id: c.id,
    descripcion: c.descripcion,
    ambito: c.ambito,
    padreId: c.padreId,
    padreDescripcion: c.padreDescripcion,
    empresaId: c.empresaId,
});

/**
 * Pulsar un día de la semana. Parte de los propios o, si hereda, de los efectivos.
 * Devuelve la lista nueva ordenada, o null (hereda) si no queda ninguno.
 */
export const alternarDiaSemana = (
    propios: number[] | null,
    efectivos: number[],
    dia: number,
): number[] | null => {
    const base = propios ?? efectivos;
    const nuevos = base.includes(dia) ? base.filter((d) => d !== dia) : [...base, dia];
    return nuevos.length === 0 ? null : [...nuevos].sort((a, b) => a - b);
};

// ---------------------------------------------------------------------------
// Vista anual
// ---------------------------------------------------------------------------

export type ClaseDia = "laborable" | "festivo" | "especial";

export type ClasificacionDia = {
    clase: ClaseDia;
    /** El día viene de un calendario antecesor (solo festivo o especial). */
    heredado: boolean;
    /** El día de la semana no es laborable en este calendario (se atenúa aunque sea festivo). */
    noLaborableSemana: boolean;
};

export type CeldaDia = {
    fecha: string;
    dia: number;
    clasificacion: ClasificacionDia;
    entrada?: DiaCalendario;
};

export type MesAnio = {
    /** 0 = enero ... 11 = diciembre. */
    mes: number;
    /** Semanas de lunes a domingo; null rellena los huecos de los extremos. */
    semanas: (CeldaDia | null)[][];
};

const dosCifras = (n: number) => String(n).padStart(2, "0");

export const fechaISO = (anio: number, mes: number, dia: number): string =>
    `${String(anio).padStart(4, "0")}-${dosCifras(mes + 1)}-${dosCifras(dia)}`;

export const anioDeFecha = (fecha: string): number => Number(fecha.slice(0, 4));

/** Día de la semana ISO (1 = lunes ... 7 = domingo) de una fecha YYYY-MM-DD. */
export const diaSemanaISO = (fecha: string): number => {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    const js = new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
    return js === 0 ? 7 : js;
};

export const diasEnMes = (anio: number, mes: number): number =>
    new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();

export const clasificarDia = (
    fecha: string,
    entrada: DiaCalendario | undefined,
    diasLaborables: number[],
): ClasificacionDia => {
    const noLaborableSemana = !diasLaborables.includes(diaSemanaISO(fecha));
    if (entrada) {
        return {
            clase: entrada.tipo === "FESTIVO" ? "festivo" : "especial",
            heredado: entrada.heredado,
            noLaborableSemana,
        };
    }
    return { clase: "laborable", heredado: false, noLaborableSemana };
};

export const diasDelAnio = (dias: DiaCalendario[], anio: number): DiaCalendario[] =>
    dias
        .filter((d) => anioDeFecha(d.fecha) === anio)
        .sort((a, b) => a.fecha.localeCompare(b.fecha));

export const construirMesesAnio = (
    anio: number,
    dias: DiaCalendario[],
    diasLaborables: number[],
): MesAnio[] => {
    const porFecha = new Map(dias.map((d) => [d.fecha, d]));

    return Array.from({ length: 12 }, (_, mes) => {
        const celdas: (CeldaDia | null)[] = Array(diaSemanaISO(fechaISO(anio, mes, 1)) - 1).fill(null);

        for (let dia = 1; dia <= diasEnMes(anio, mes); dia++) {
            const fecha = fechaISO(anio, mes, dia);
            const entrada = porFecha.get(fecha);
            celdas.push({
                fecha,
                dia,
                clasificacion: clasificarDia(fecha, entrada, diasLaborables),
                entrada,
            });
        }
        while (celdas.length % 7 !== 0) celdas.push(null);

        const semanas: (CeldaDia | null)[][] = [];
        for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));

        return { mes, semanas };
    });
};

export type AccionDia =
    | { accion: "CREAR"; fecha: string; base?: DiaCalendario }
    | { accion: "CAMBIAR"; dia: DiaCalendario };

/**
 * Qué hace pulsar un día en la vista anual: sin entrada, crear uno; propio, cambiarlo;
 * heredado, crear uno propio que lo anule (partiendo de sus datos).
 */
export const accionAlPulsarDia = (fecha: string, dias: DiaCalendario[]): AccionDia => {
    const entrada = dias.find((d) => d.fecha === fecha);
    if (!entrada) return { accion: "CREAR", fecha };
    if (entrada.heredado) return { accion: "CREAR", fecha, base: entrada };
    return { accion: "CAMBIAR", dia: entrada };
};

export const diaEsEditable = (dia: DiaCalendario | null): boolean => !!dia && !dia.heredado;
