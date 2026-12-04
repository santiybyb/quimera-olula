import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

/**
 * Franja semanal de un turno. `diaSemana`: 1 = lunes … 7 = domingo.
 * Horas en formato 'HH:MM'. Si `horaFin <= horaInicio` cruza la medianoche
 * y pertenece al día en que empieza.
 */
export interface FranjaTurno {
    diaSemana: number;
    horaInicio: string;
    horaFin: string;
}

/**
 * Turno (/empresa/turno). `empresaId` vacío = turno compartido por todas las empresas.
 * La lista (GET /empresa/turno) no trae franjas: llegan vacías; el detalle sí las trae.
 */
export interface Turno extends Entidad {
    id: string;
    descripcion: string;
    empresaId: string;
    minutosSemana: number;
    franjas: FranjaTurno[];
}

export interface NuevoTurno extends Modelo {
    descripcion: string;
    empresaId: string;
}

/**
 * Datos de la copia de un turno.
 */
export interface CopiaTurno extends Modelo {
    descripcion: string;
    empresaId: string;
}

export type CambiosTurno = Partial<Pick<Turno, "descripcion">>;

export type GetTurno = (id: string) => Promise<Turno>;

export type GetTurnos = (criteria: Criteria) => RespuestaLista<Turno>;

export type PostTurno = (nuevo: NuevoTurno, franjas?: FranjaTurno[]) => Promise<string>;

export type PatchTurno = (id: string, cambios: CambiosTurno) => Promise<void>;

export type PutFranjasTurno = (id: string, franjas: FranjaTurno[]) => Promise<void>;

export type PostCopiarTurno = (id: string, copia: CopiaTurno) => Promise<string>;

export type DeleteTurno = (id: string) => Promise<void>;

/**
 * Motivo por el que una lista de franjas no es válida (para traducirlo en la UI).
 */
export type ErrorFranjas =
    | { codigo: "hora_no_valida"; dia: number }
    | { codigo: "misma_hora"; dia: number }
    | { codigo: "solape"; dia: number; franja: string; otroDia: number; otraFranja: string };
