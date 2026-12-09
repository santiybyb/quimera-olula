import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";
import { tProyectos } from "#/proyectos/i18n/index.ts";

export type EstadoProyecto = 'ABIERTO' | 'CERRADO' | 'EN_CURSO' | 'CANCELADO' | 'SUSPENDIDO';

/** Texto visible del estado del proyecto; el valor guardado no cambia. */
export const getDescripcionEstado = (estado: EstadoProyecto): string => {
    switch (estado) {
        case "ABIERTO": return tProyectos("proyecto.estados.abierto");
        case "EN_CURSO": return tProyectos("proyecto.estados.enCurso");
        case "SUSPENDIDO": return tProyectos("proyecto.estados.suspendido");
        case "CERRADO": return tProyectos("proyecto.estados.cerrado");
        case "CANCELADO": return tProyectos("proyecto.estados.cancelado");
        default: return estado;
    }
};

export interface Proyecto extends Entidad {
    id: string;
    nombre: string;
    nombreCompleto: string;
    estado: EstadoProyecto;
    fechaInicio: Date;
    fechaFin: Date | null;
}

export interface NuevoProyecto extends Modelo {
    nombre: string;
    idCliente: string;
    nombreCliente: string;
}

export type CambiosProyecto = Partial<Proyecto>;

export type GetProyecto = (id: string) => Promise<Proyecto>;
export type GetProyectos = (criteria: Criteria) => RespuestaLista<Proyecto>;
export type PostProyecto = (nuevoProyecto: NuevoProyecto) => Promise<string>;
export type PatchProyecto = (id: string, cambios: CambiosProyecto) => Promise<void>;
export type DeleteProyecto = (id: string) => Promise<void>;
