import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { tComun } from "../i18n/index.ts";
import ApiUrls from "../urls.ts";
import { Correo, GetRemitenteCorreo, PostCorreo, RemitenteCorreo } from "./diseño.ts";

export interface RemitenteCorreoApi {
    email: string | null;
    firma: string | null;
    configurado: boolean;
}

const urls = new ApiUrls();

export const remitenteCorreoDesdeApi = (api: RemitenteCorreoApi): RemitenteCorreo => ({
    email: api.email ?? null,
    firma: api.firma?.trim() ? api.firma : null,
    configurado: !!api.configurado,
});

/**
 * El cuerpo multipart de `POST /comun/correo`: los textos con sus nombres de la
 * API y un `adjuntos` por fichero (mismo nombre de campo, el servidor los recoge
 * como lista).
 */
export const correoAFormData = (correo: Correo): FormData => {
    const formData = new FormData();
    formData.append("para", correo.para);
    formData.append("cc", correo.cc);
    formData.append("cco", correo.cco);
    formData.append("asunto", correo.asunto);
    formData.append("cuerpo", correo.cuerpoHtml);
    formData.append("incluir_firma", correo.incluirFirma ? "true" : "false");
    correo.adjuntos.forEach((fichero) => formData.append("adjuntos", fichero, fichero.name));
    return formData;
};

export const getRemitenteCorreo: GetRemitenteCorreo = async () => {
    const respuesta = await RestAPI.get<{ datos: RemitenteCorreoApi }>(
        urls.CORREO_REMITENTE, tComun("correo.errorRemitente"),
    );
    return remitenteCorreoDesdeApi(respuesta.datos);
};

export const postCorreo: PostCorreo = async (correo) => {
    await RestAPI.query<FormData, { datos: { enviado: boolean } }>(
        urls.CORREO, correoAFormData(correo), tComun("correo.errorEnviar"),
    );
};
