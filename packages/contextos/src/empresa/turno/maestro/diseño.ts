import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { Turno } from "../diseño.js";

export type EstadoMaestroTurno = 'INICIAL' | 'CREANDO';

export type ContextoMaestroTurno = {
    estado: EstadoMaestroTurno;
    turnos: ListaActivaEntidades<Turno>;
};
