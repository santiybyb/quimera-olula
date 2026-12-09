import { RestAPI } from "@olula/lib/api/rest_api.ts";
import {
    CambiosPlantillaEmail,
    DeletePlantillaEmail,
    GetPlantillaEmail,
    GetPlantillasEmailMaestro,
    PatchPlantillaEmail,
    PlantillaEmail,
    PostPlantillaEmail,
} from "./diseño.ts";
import { tComun } from "../i18n/index.ts";

/** Ruta REST de las plantillas de email (única constante: ajustar aquí si cambia en el backend). */
export const URL_PLANTILLA_EMAIL = "/comun/plantilla_email";

const baseUrl = URL_PLANTILLA_EMAIL;

const urlPlantillaEmail = (id: string) => `${baseUrl}/${encodeURIComponent(id)}`;

export interface PlantillaEmailApi {
    id: number | string;
    nombre: string | null;
    documento: string | null;
    asunto: string | null;
    cuerpo: string | null;
}

export const plantillaEmailDesdeApi = (api: PlantillaEmailApi): PlantillaEmail => ({
    id: String(api.id),
    nombre: api.nombre ?? "",
    documento: api.documento ?? "",
    asunto: api.asunto ?? "",
    cuerpo: api.cuerpo ?? "",
});

/** Solo los campos presentes; nombre y asunto sin espacios en los extremos (el cuerpo se respeta). */
export const cambiosPlantillaEmailAApi = (cambios: CambiosPlantillaEmail) => {
    const api: Record<string, string> = {};
    if (cambios.nombre !== undefined) api.nombre = cambios.nombre.trim();
    if (cambios.documento !== undefined) api.documento = cambios.documento;
    if (cambios.asunto !== undefined) api.asunto = cambios.asunto.trim();
    if (cambios.cuerpo !== undefined) api.cuerpo = cambios.cuerpo;
    return api;
};

export const getPlantillasEmailMaestro: GetPlantillasEmailMaestro = async (criteria) =>
    RestAPI.getQuery<PlantillaEmail, PlantillaEmailApi>(baseUrl, criteria, plantillaEmailDesdeApi);

export const getPlantillaEmail: GetPlantillaEmail = async (id) =>
    RestAPI.getItem<PlantillaEmail, PlantillaEmailApi>(urlPlantillaEmail(id), plantillaEmailDesdeApi);

export const postPlantillaEmail: PostPlantillaEmail = async (nueva) => {
    const respuesta = await RestAPI.post(baseUrl, cambiosPlantillaEmailAApi(nueva), tComun("plantillaEmail.errorAlCrearLaPlantilla"));
    return String(respuesta.id);
};

export const patchPlantillaEmail: PatchPlantillaEmail = async (id, cambios) => {
    await RestAPI.patch(urlPlantillaEmail(id), cambiosPlantillaEmailAApi(cambios), tComun("plantillaEmail.errorAlGuardarLaPlantilla"));
};

export const deletePlantillaEmail: DeletePlantillaEmail = async (id) => {
    await RestAPI.delete(urlPlantillaEmail(id), tComun("plantillaEmail.errorAlBorrarLaPlantilla"));
};
