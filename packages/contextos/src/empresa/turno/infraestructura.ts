import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { tEmpresa } from "#/empresa/i18n/index.ts";
import Empresa_Urls from "../comun/urls.js";
import {
    CopiaTurno,
    DeleteTurno,
    FranjaTurno,
    GetTurno,
    GetTurnos,
    NuevoTurno,
    PatchTurno,
    PostCopiarTurno,
    PostTurno,
    PutFranjasTurno,
    Turno,
} from "./diseño.js";

interface FranjaTurnoApi {
    dia_semana: number;
    hora_inicio: string;
    hora_fin: string;
}

export interface TurnoApi {
    id: string;
    descripcion: string;
    empresa_id: string | null;
    minutos_semana: number;
    franjas?: FranjaTurnoApi[];
}

interface NuevoTurnoApi {
    descripcion: string;
    empresa_id: string | null;
    franjas: FranjaTurnoApi[];
}

interface CopiaTurnoApi {
    descripcion: string;
    empresa_id: string | null;
}

interface CambiosTurnoApi {
    descripcion?: string;
}

interface FranjasTurnoApi {
    franjas: FranjaTurnoApi[];
}

const baseUrl = new Empresa_Urls().TURNO;

/** El servidor puede devolver 'HH:MM:SS'; el dominio trabaja con 'HH:MM'. */
const hora = (h: string): string => h.slice(0, 5);

const franjaDesdeApi = (f: FranjaTurnoApi): FranjaTurno => ({
    diaSemana: f.dia_semana,
    horaInicio: hora(f.hora_inicio),
    horaFin: hora(f.hora_fin),
});

export const franjaAApi = (f: FranjaTurno): FranjaTurnoApi => ({
    dia_semana: f.diaSemana,
    hora_inicio: f.horaInicio,
    hora_fin: f.horaFin,
});

export const turnoDesdeApi = (api: TurnoApi): Turno => ({
    id: api.id,
    descripcion: api.descripcion,
    empresaId: api.empresa_id ?? "",
    minutosSemana: api.minutos_semana,
    franjas: (api.franjas ?? []).map(franjaDesdeApi),
});

export const getTurno: GetTurno = async (id) => {
    return await RestAPI.getItem<Turno, TurnoApi>(`${baseUrl}/${id}`, turnoDesdeApi);
};

export const getTurnos: GetTurnos = async (criteria) => {
    return await RestAPI.getQuery<Turno, TurnoApi>(baseUrl, criteria, turnoDesdeApi);
};

export const postTurno: PostTurno = async (nuevo: NuevoTurno, franjas = []) => {
    const respuesta = await RestAPI.post<NuevoTurnoApi>(
        baseUrl,
        {
            descripcion: nuevo.descripcion,
            empresa_id: nuevo.empresaId || null,
            franjas: franjas.map(franjaAApi),
        },
        tEmpresa("turno.errorAlCrearTurno"),
    );
    return respuesta.id;
};

export const patchTurno: PatchTurno = async (id, cambios) => {
    const api: CambiosTurnoApi = {};
    if (cambios.descripcion !== undefined) api.descripcion = cambios.descripcion;
    await RestAPI.patch<CambiosTurnoApi>(
        `${baseUrl}/${id}`,
        api,
        tEmpresa("turno.errorAlActualizarTurno"),
    );
};

export const putFranjasTurno: PutFranjasTurno = async (id, franjas) => {
    await RestAPI.put<FranjasTurnoApi>(
        `${baseUrl}/${id}/franjas`,
        { franjas: franjas.map(franjaAApi) },
        tEmpresa("turno.errorAlGuardarLasFranjas"),
    );
};

export const postCopiarTurno: PostCopiarTurno = async (id, copia: CopiaTurno) => {
    const respuesta = await RestAPI.post<CopiaTurnoApi>(
        `${baseUrl}/${id}/copiar`,
        { descripcion: copia.descripcion, empresa_id: copia.empresaId || null },
        tEmpresa("turno.errorAlCopiarTurno"),
    );
    return respuesta.id;
};

export const deleteTurno: DeleteTurno = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, tEmpresa("turno.errorAlEliminarTurno"));
};
