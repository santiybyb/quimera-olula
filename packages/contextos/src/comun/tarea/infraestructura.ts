import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { Criteria, ClausulaFiltro } from "@olula/lib/diseño.ts";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { criteriaAQueryString } from "@olula/lib/infraestructura.ts";
import ComunUrls from "../urls.ts";
import { fechaIso } from "./dominio.ts";
import {
    CambiosTarea,
    DeleteTarea,
    EstadoTarea,
    GetTarea,
    GetTareas,
    NuevaTarea,
    PatchAccionTarea,
    PatchAsignarTarea,
    PatchTarea,
    PostTarea,
    PrioridadTarea,
    Tarea,
    TipoResponsableTarea,
} from "./diseño.ts";

const baseUrl = new ComunUrls().TAREA;

interface TareaApi {
    id: string;
    titulo: string;
    descripcion: string | null;
    estado: EstadoTarea;
    prioridad: PrioridadTarea;
    responsable: { tipo: TipoResponsableTarea; id: string; nombre: string | null };
    fecha: string | null;
    fecha_fin: string | null;
    hora_inicio: string | null;
    hora_fin: string | null;
    vinculo: { recurso: string; id: string; descripcion: string | null } | null;
    creada_por: string;
    creada_en: string;
    iniciada_por: string | null;
    iniciada_en: string | null;
    hecha_por: string | null;
    hecha_en: string | null;
}

interface NuevaTareaApi {
    titulo: string;
    descripcion: string | null;
    prioridad: PrioridadTarea;
    fecha: string | null;
    fecha_fin: string | null;
    hora_inicio: string | null;
    hora_fin: string | null;
    vinculo?: { recurso: string; id: string; descripcion: string | null };
}

type CambiosTareaApi = Partial<Omit<NuevaTareaApi, "vinculo">>;

const hora = (h: string | null | undefined): string => (h ?? "").slice(0, 5);
const fecha = (f: string | null | undefined): string => (f ?? "").slice(0, 10);

export const tareaDesdeApi = (api: TareaApi): Tarea => ({
    id: api.id,
    titulo: api.titulo,
    descripcion: api.descripcion ?? "",
    estado: api.estado,
    prioridad: api.prioridad,
    responsableTipo: api.responsable.tipo,
    responsableId: api.responsable.id,
    responsableNombre: api.responsable.nombre ?? api.responsable.id,
    fecha: fecha(api.fecha),
    fechaFin: fecha(api.fecha_fin),
    horaInicio: hora(api.hora_inicio),
    horaFin: hora(api.hora_fin),
    vinculoRecurso: api.vinculo?.recurso ?? "",
    vinculoId: api.vinculo?.id ?? "",
    vinculoDescripcion: api.vinculo?.descripcion ?? "",
    creadaPor: api.creada_por,
    creadaEn: api.creada_en,
    iniciadaPor: api.iniciada_por ?? "",
    iniciadaEn: api.iniciada_en ?? "",
    hechaPor: api.hecha_por ?? "",
    hechaEn: api.hecha_en ?? "",
});

export const nuevaTareaAApi = (n: NuevaTarea, vinculo?: { recurso: string; id: string; descripcion: string }): NuevaTareaApi => ({
    titulo: n.titulo,
    descripcion: n.descripcion || null,
    prioridad: n.prioridad,
    fecha: fechaIso(n.fecha) || null,
    fecha_fin: fechaIso(n.fechaFin) || null,
    hora_inicio: n.horaInicio || null,
    hora_fin: n.horaFin || null,
    ...(vinculo
        ? { vinculo: { recurso: vinculo.recurso, id: vinculo.id, descripcion: vinculo.descripcion || null } }
        : {}),
});

export const cambiosTareaAApi = (c: CambiosTarea): CambiosTareaApi => {
    const cambios: CambiosTareaApi = {};
    if (c.titulo !== undefined) cambios.titulo = c.titulo;
    if (c.descripcion !== undefined) cambios.descripcion = c.descripcion || null;
    if (c.prioridad !== undefined) cambios.prioridad = c.prioridad;
    if (c.fecha !== undefined) cambios.fecha = fechaIso(c.fecha) || null;
    if (c.fechaFin !== undefined) cambios.fecha_fin = fechaIso(c.fechaFin) || null;
    if (c.horaInicio !== undefined) cambios.hora_inicio = c.horaInicio || null;
    if (c.horaFin !== undefined) cambios.hora_fin = c.horaFin || null;
    return cambios;
};

export const getTarea: GetTarea = async (id) => {
    return await RestAPI.getItem<Tarea, TareaApi>(
        `${baseUrl}/${id}`,
        tareaDesdeApi,
        "Error al obtener tarea",
    );
};

export const getTareas: GetTareas = async (criteria, ambito = "todas") => {
    const q = criteriaAQueryString(criteria);
    const url = `${baseUrl}${q}${q ? "&" : "?"}ambito=${ambito}`;
    const respuesta = await RestAPI.get<{ datos: TareaApi[]; total: number }>(url, "Error al obtener tareas");
    return { datos: respuesta.datos.map(tareaDesdeApi), total: respuesta.total };
};

/** Las tareas apuntadas sobre un registro de otro contexto (la pestaña «Tareas» de un proyecto). */
export const getTareasVinculadas = async (recurso: string, id: string) => {
    const criteria: Criteria = {
        ...criteriaDefecto,
        filtro: [
            ["vinculo_recurso", "=", recurso],
            ["vinculo_id", "=", id],
        ] as ClausulaFiltro[],
        orden: ["creada_en", "DESC"],
        paginacion: { pagina: 1, limite: 200 },
    };
    return await getTareas(criteria);
};

export const postTarea: PostTarea = async (nueva, vinculo) => {
    const respuesta = await RestAPI.post<NuevaTareaApi>(
        baseUrl,
        nuevaTareaAApi(nueva, vinculo),
        "Error al crear tarea",
    );
    return respuesta.id;
};

export const patchTarea: PatchTarea = async (id, cambios) => {
    await RestAPI.patch<CambiosTareaApi>(
        `${baseUrl}/${id}`,
        cambiosTareaAApi(cambios),
        "Error al actualizar tarea",
    );
};

export const deleteTarea: DeleteTarea = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, "Error al borrar tarea");
};

export const patchAsignarTarea: PatchAsignarTarea = async (id, tipo, responsableId) => {
    await RestAPI.patch<{ responsable: { tipo: string; id: string } }>(
        `${baseUrl}/${id}/asignar`,
        { responsable: { tipo, id: responsableId } },
        "Error al asignar tarea",
    );
};

/** reclamar, empezar, completar, cancelar o reabrir: PATCH sin cuerpo. */
export const patchAccionTarea: PatchAccionTarea = async (id, accion) => {
    await RestAPI.patch(`${baseUrl}/${id}/${accion}`, {}, "Error al cambiar el estado de la tarea");
};
