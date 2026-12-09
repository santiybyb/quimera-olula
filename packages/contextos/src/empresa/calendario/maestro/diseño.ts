import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { ItemCalendario } from "../diseño.js";

export type EstadoMaestroCalendario = 'INICIAL' | 'CREANDO';

export type ContextoMaestroCalendario = {
    estado: EstadoMaestroCalendario;
    calendarios: ListaActivaEntidades<ItemCalendario>;
};
