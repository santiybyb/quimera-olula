import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export type AmbitoCalendario = "NACIONAL" | "AUTONOMICO" | "LOCAL" | "EMPRESA";

export type TipoDiaCalendario = "FESTIVO" | "ESPECIAL";

/**
 * Calendario tal como sale en el maestro (lista). Los opcionales de la API (padre, empresa)
 * se guardan como "" cuando no hay: convención del resto de módulos de empresa.
 * `empresaId` vacío = calendario compartido por todas las empresas.
 */
export interface ItemCalendario extends Entidad {
    id: string;
    descripcion: string;
    ambito: AmbitoCalendario;
    padreId: string;
    padreDescripcion: string;
    empresaId: string;
}

/**
 * `diasSemanaLaborables` son los propios (null = hereda del padre) y los efectivos
 * los que valen tras la herencia. Días de la semana ISO: 1 = lunes ... 7 = domingo.
 */
export interface Calendario extends ItemCalendario {
    diasSemanaLaborables: number[] | null;
    diasSemanaLaborablesEfectivos: number[];
}

/**
 * Día de un calendario ya resuelto con la herencia. Su `id` es la fecha (YYYY-MM-DD, string:
 * no es un Date para evitar desfases de zona horaria). `heredado` indica que lo define un
 * antecesor (`calendarioId`) y no este calendario.
 */
export interface DiaCalendario extends Entidad {
    id: string;
    fecha: string;
    tipo: TipoDiaCalendario;
    descripcion: string;
    turnoId: string;
    heredado: boolean;
    calendarioId: string;
}

/** Calendario con sus días (los de todos los años), como lo devuelve GET /empresa/calendario/<id>. */
export interface CalendarioConDias extends Calendario {
    dias: DiaCalendario[];
}

/** Campos editables de la cabecera con auto-guardado (los días de la semana van aparte). */
export interface CabeceraCalendario extends Modelo {
    id: string;
    descripcion: string;
    ambito: AmbitoCalendario;
    padreId: string;
    padreDescripcion: string;
    empresaId: string;
}

export interface NuevoCalendario extends Modelo {
    descripcion: string;
    ambito: AmbitoCalendario;
    padreId: string;
    padreDescripcion: string;
    empresaId: string;
    empresaDescripcion: string;
    diasSemanaLaborables: number[] | null;
}

export interface NuevoDiaCalendario extends Modelo {
    fecha: string;
    tipo: TipoDiaCalendario;
    descripcion: string;
    turnoId: string;
    turnoDescripcion: string;
}

/** Modelo del formulario de cambio de un día: la fecha no se cambia. */
export interface EdicionDiaCalendario extends Modelo {
    tipo: TipoDiaCalendario;
    descripcion: string;
    turnoId: string;
    turnoDescripcion: string;
}

export interface CopiaDiasCalendario extends Modelo {
    anioOrigen: number;
    anioDestino: number;
}

export type CambiosCalendario = Partial<{
    descripcion: string;
    ambito: AmbitoCalendario;
    padreId: string;
    diasSemanaLaborables: number[] | null;
}>;

export type CambiosDiaCalendario = Partial<{
    tipo: TipoDiaCalendario;
    descripcion: string;
    turnoId: string;
}>;

/** Turno mínimo para los selectores y para nombrar el turno de los días especiales. */
export interface TurnoCalendario extends Entidad {
    id: string;
    descripcion: string;
}

export type GetCalendario = (id: string) => Promise<CalendarioConDias>;

export type GetCalendarios = (criteria: Criteria) => RespuestaLista<ItemCalendario>;

export type PostCalendario = (nuevo: NuevoCalendario) => Promise<string>;

export type PatchCalendario = (id: string, cambios: CambiosCalendario) => Promise<void>;

export type DeleteCalendario = (id: string) => Promise<void>;

export type PostDiaCalendario = (id: string, nuevo: NuevoDiaCalendario) => Promise<void>;

export type PatchDiaCalendario = (id: string, fecha: string, cambios: CambiosDiaCalendario) => Promise<void>;

export type DeleteDiaCalendario = (id: string, fecha: string) => Promise<void>;

export type PostCopiarDiasCalendario = (id: string, copia: CopiaDiasCalendario) => Promise<void>;

export type GetTurnosCalendario = (criteria: Criteria) => RespuestaLista<TurnoCalendario>;
