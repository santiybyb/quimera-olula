import { RestAPI } from "@olula/lib/api/rest_api.ts";
import ApiUrls from "../comun/urls.js";
import {
    AmbitoCalendario,
    CalendarioConDias,
    CambiosCalendario,
    CambiosDiaCalendario,
    DeleteCalendario,
    DeleteDiaCalendario,
    DiaCalendario,
    GetCalendario,
    GetCalendarios,
    GetTurnosCalendario,
    ItemCalendario,
    NuevoCalendario,
    NuevoDiaCalendario,
    PatchCalendario,
    PatchDiaCalendario,
    PostCalendario,
    PostCopiarDiasCalendario,
    PostDiaCalendario,
    TipoDiaCalendario,
    TurnoCalendario,
} from "./diseño.js";

export interface ItemCalendarioApi {
    id: string;
    descripcion: string;
    ambito: AmbitoCalendario;
    padre_id: string | null;
    padre_descripcion: string | null;
    empresa_id: string | null;
}

export interface DiaCalendarioApi {
    fecha: string;
    tipo: TipoDiaCalendario;
    descripcion: string;
    turno_id: string | null;
    heredado: boolean;
    calendario_id: string;
}

export interface CalendarioApi extends ItemCalendarioApi {
    dias_semana_laborables: number[] | null;
    dias_semana_laborables_efectivos: number[];
    dias: DiaCalendarioApi[];
}

interface NuevoCalendarioApi {
    descripcion: string;
    ambito: AmbitoCalendario;
    padre_id: string | null;
    empresa_id: string | null;
    dias_semana_laborables: number[] | null;
}

interface CambiosCalendarioApi {
    descripcion: string;
    ambito: AmbitoCalendario;
    padre_id: string | null;
    dias_semana_laborables: number[] | null;
}

interface NuevoDiaCalendarioApi {
    fecha: string;
    tipo: TipoDiaCalendario;
    descripcion: string;
    turno_id: string | null;
}

interface CambiosDiaCalendarioApi {
    tipo: TipoDiaCalendario;
    descripcion: string;
    turno_id: string | null;
}

interface CopiaDiasCalendarioApi {
    anio_origen: number;
    anio_destino: number;
}

interface TurnoApi {
    id: string;
    descripcion: string;
}

const baseUrl = new ApiUrls().CALENDARIO;
// El turno es de otro módulo (empresa/turno); aquí solo se lee para selector y descripciones.
const urlTurnos = "/empresa/turno";

export const itemCalendarioDesdeApi = (api: ItemCalendarioApi): ItemCalendario => ({
    id: api.id,
    descripcion: api.descripcion,
    ambito: api.ambito,
    padreId: api.padre_id ?? "",
    padreDescripcion: api.padre_descripcion ?? "",
    empresaId: api.empresa_id ?? "",
});

export const diaCalendarioDesdeApi = (api: DiaCalendarioApi): DiaCalendario => ({
    id: api.fecha,
    fecha: api.fecha,
    tipo: api.tipo,
    descripcion: api.descripcion,
    turnoId: api.turno_id ?? "",
    heredado: api.heredado,
    calendarioId: api.calendario_id,
});

export const calendarioDesdeApi = (api: CalendarioApi): CalendarioConDias => ({
    ...itemCalendarioDesdeApi(api),
    diasSemanaLaborables: api.dias_semana_laborables,
    diasSemanaLaborablesEfectivos: api.dias_semana_laborables_efectivos,
    dias: api.dias.map(diaCalendarioDesdeApi),
});

export const nuevoCalendarioAApi = (n: NuevoCalendario): NuevoCalendarioApi => ({
    descripcion: n.descripcion,
    ambito: n.ambito,
    padre_id: n.padreId || null,
    empresa_id: n.empresaId || null,
    dias_semana_laborables: n.diasSemanaLaborables && n.diasSemanaLaborables.length > 0
        ? n.diasSemanaLaborables
        : null,
});

export const cambiosCalendarioAApi = (c: CambiosCalendario): Partial<CambiosCalendarioApi> => {
    const cambios: Partial<CambiosCalendarioApi> = {};
    if (c.descripcion !== undefined) cambios.descripcion = c.descripcion;
    if (c.ambito !== undefined) cambios.ambito = c.ambito;
    if (c.padreId !== undefined) cambios.padre_id = c.padreId || null;
    if (c.diasSemanaLaborables !== undefined) cambios.dias_semana_laborables = c.diasSemanaLaborables;
    return cambios;
};

export const nuevoDiaAApi = (n: NuevoDiaCalendario): NuevoDiaCalendarioApi => ({
    fecha: n.fecha,
    tipo: n.tipo,
    descripcion: n.descripcion,
    turno_id: n.tipo === "ESPECIAL" ? n.turnoId || null : null,
});

export const cambiosDiaAApi = (c: CambiosDiaCalendario): Partial<CambiosDiaCalendarioApi> => {
    const cambios: Partial<CambiosDiaCalendarioApi> = {};
    if (c.tipo !== undefined) cambios.tipo = c.tipo;
    if (c.descripcion !== undefined) cambios.descripcion = c.descripcion;
    if (c.turnoId !== undefined) cambios.turno_id = c.turnoId || null;
    return cambios;
};

export const getCalendario: GetCalendario = async (id) => {
    return await RestAPI.getItem<CalendarioConDias, CalendarioApi>(
        `${baseUrl}/${id}`,
        calendarioDesdeApi,
        "Error al obtener calendario",
    );
};

export const getCalendarios: GetCalendarios = async (criteria) => {
    return await RestAPI.getQuery<ItemCalendario, ItemCalendarioApi>(
        baseUrl,
        criteria,
        itemCalendarioDesdeApi,
        "Error al obtener calendarios",
    );
};

export const postCalendario: PostCalendario = async (nuevo) => {
    const respuesta = await RestAPI.post<NuevoCalendarioApi>(
        baseUrl,
        nuevoCalendarioAApi(nuevo),
        "Error al crear calendario",
    );
    return respuesta.id;
};

export const patchCalendario: PatchCalendario = async (id, cambios) => {
    await RestAPI.patch<CambiosCalendarioApi>(
        `${baseUrl}/${id}`,
        cambiosCalendarioAApi(cambios),
        "Error al actualizar calendario",
    );
};

export const deleteCalendario: DeleteCalendario = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, "Error al borrar calendario");
};

export const postDiaCalendario: PostDiaCalendario = async (id, nuevo) => {
    await RestAPI.post<NuevoDiaCalendarioApi>(
        `${baseUrl}/${id}/dia`,
        nuevoDiaAApi(nuevo),
        "Error al crear día",
    );
};

export const patchDiaCalendario: PatchDiaCalendario = async (id, fecha, cambios) => {
    await RestAPI.patch<CambiosDiaCalendarioApi>(
        `${baseUrl}/${id}/dia/${fecha}`,
        cambiosDiaAApi(cambios),
        "Error al actualizar día",
    );
};

export const deleteDiaCalendario: DeleteDiaCalendario = async (id, fecha) => {
    await RestAPI.delete(`${baseUrl}/${id}/dia/${fecha}`, "Error al borrar día");
};

export const postCopiarDiasCalendario: PostCopiarDiasCalendario = async (id, copia) => {
    await RestAPI.post<CopiaDiasCalendarioApi>(
        `${baseUrl}/${id}/copiar_dias`,
        { anio_origen: copia.anioOrigen, anio_destino: copia.anioDestino },
        "Error al copiar días",
    );
};

export const getTurnosCalendario: GetTurnosCalendario = async (criteria) => {
    return await RestAPI.getQuery<TurnoCalendario, TurnoApi>(
        urlTurnos,
        criteria,
        (t) => ({ id: t.id, descripcion: t.descripcion }),
        "Error al obtener turnos",
    );
};

/**
 * Festivos y días especiales de un calendario (con la herencia resuelta) entre dos fechas
 * (YYYY-MM-DD): lo que superpone la agenda del dashboard.
 */
export const getFestivosCalendario = async (
    id: string,
    desde: string,
    hasta: string,
): Promise<DiaCalendario[]> => {
    const query = new URLSearchParams({ desde, hasta }).toString();
    return await RestAPI.getLista<DiaCalendario, DiaCalendarioApi>(
        `${baseUrl}/${id}/festivos?${query}`,
        diaCalendarioDesdeApi,
        "Error al obtener festivos",
    );
};
