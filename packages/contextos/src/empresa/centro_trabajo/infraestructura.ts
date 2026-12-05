import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { tEmpresa } from "#/empresa/i18n/index.ts";
import Empresa_Urls from "../comun/urls.js";
import {
    CambiosCentroTrabajo,
    CentroTrabajo,
    DeleteCentroTrabajo,
    GetCentroTrabajo,
    GetCentrosTrabajo,
    NuevoCentroTrabajo,
    PatchCentroTrabajo,
    PostCentroTrabajo,
} from "./diseño.js";

/** Lo que el servidor admite como dirección (el resto de campos se ignora). */
interface DireccionCentroApi {
    nombre_via: string;
    ciudad: string;
    cod_postal?: string | null;
    provincia?: string | null;
    provincia_id?: string | null;
    pais_id?: string | null;
}

export interface CentroTrabajoApi {
    id: string;
    descripcion: string;
    empresa_id: string;
    empresa_nombre: string;
    ciudad: string | null;
    calendario_id: string | null;
    calendario_descripcion: string | null;
    // Solo en el detalle
    calendario_efectivo_id?: string | null;
    direccion: string | null;
    cod_postal: string | null;
    provincia: string | null;
    provincia_id: string | null;
    pais_id: string | null;
}

interface NuevoCentroTrabajoApi {
    descripcion: string;
    empresa_id: string;
    direccion: DireccionCentroApi;
    calendario_id: string | null;
}

interface CambiosCentroTrabajoApi {
    descripcion?: string;
    direccion?: DireccionCentroApi;
    calendario_id?: string | null;
}

const baseUrl = new Empresa_Urls().CENTRO_TRABAJO;

const direccionAApi = (d: {
    nombreVia: string;
    codPostal: string;
    ciudad: string;
    provinciaId: string;
    provincia: string;
    paisId: string;
}): DireccionCentroApi => ({
    nombre_via: d.nombreVia,
    ciudad: d.ciudad,
    cod_postal: d.codPostal || null,
    provincia: d.provincia || null,
    provincia_id: d.provinciaId || null,
    pais_id: d.paisId || null,
});

export const centroTrabajoDesdeApi = (api: CentroTrabajoApi): CentroTrabajo => ({
    id: api.id,
    descripcion: api.descripcion,
    empresaId: api.empresa_id,
    empresaNombre: api.empresa_nombre,
    calendarioId: api.calendario_id ?? "",
    calendarioDescripcion: api.calendario_descripcion ?? "",
    calendarioEfectivoId: api.calendario_efectivo_id ?? "",

    nombreVia: api.direccion ?? "",
    codPostal: api.cod_postal ?? "",
    ciudad: api.ciudad ?? "",
    provinciaId: api.provincia_id ?? "",
    provincia: api.provincia ?? "",
    paisId: api.pais_id ?? "",
});

export const nuevoCentroTrabajoAApi = (c: NuevoCentroTrabajo): NuevoCentroTrabajoApi => ({
    descripcion: c.descripcion,
    empresa_id: c.empresaId,
    direccion: direccionAApi(c),
    calendario_id: c.calendarioId || null,
});

export const cambiosCentroTrabajoAApi = (c: CambiosCentroTrabajo): CambiosCentroTrabajoApi => {
    const cambios: CambiosCentroTrabajoApi = {};
    if (c.descripcion !== undefined) cambios.descripcion = c.descripcion;
    if (c.calendarioId !== undefined) cambios.calendario_id = c.calendarioId || null;

    // La dirección viaja completa: si llega algún campo, el cambiar_direccion los envía todos.
    const camposDireccion = [c.nombreVia, c.codPostal, c.ciudad, c.provinciaId, c.provincia, c.paisId];
    if (camposDireccion.some((x) => x !== undefined)) {
        cambios.direccion = direccionAApi({
            nombreVia: c.nombreVia ?? "",
            codPostal: c.codPostal ?? "",
            ciudad: c.ciudad ?? "",
            provinciaId: c.provinciaId ?? "",
            provincia: c.provincia ?? "",
            paisId: c.paisId ?? "",
        });
    }
    return cambios;
};

export const getCentroTrabajo: GetCentroTrabajo = async (id) => {
    return await RestAPI.getItem<CentroTrabajo, CentroTrabajoApi>(
        `${baseUrl}/${id}`,
        centroTrabajoDesdeApi,
    );
};

export const getCentrosTrabajo: GetCentrosTrabajo = async (criteria) => {
    return await RestAPI.getQuery<CentroTrabajo, CentroTrabajoApi>(
        baseUrl,
        criteria,
        centroTrabajoDesdeApi,
    );
};

export const postCentroTrabajo: PostCentroTrabajo = async (nuevo) => {
    const respuesta = await RestAPI.post<NuevoCentroTrabajoApi>(
        baseUrl,
        nuevoCentroTrabajoAApi(nuevo),
        tEmpresa("centroTrabajo.errorAlCrearCentroTrabajo"),
    );
    return respuesta.id;
};

export const patchCentroTrabajo: PatchCentroTrabajo = async (id, cambios) => {
    await RestAPI.patch<CambiosCentroTrabajoApi>(
        `${baseUrl}/${id}`,
        cambiosCentroTrabajoAApi(cambios),
        tEmpresa("centroTrabajo.errorAlActualizarCentroTrabajo"),
    );
};

export const deleteCentroTrabajo: DeleteCentroTrabajo = async (id) => {
    await RestAPI.delete(
        `${baseUrl}/${id}`,
        tEmpresa("centroTrabajo.errorAlEliminarCentroTrabajo"),
    );
};
