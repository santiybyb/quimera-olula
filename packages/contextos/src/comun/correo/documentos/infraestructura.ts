import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { DatosEnvioMailDocumento, PlantillaCorreoDocumento } from "./diseño.ts";

interface PlantillaCorreoDocumentoApi {
    asunto: string | null;
    cuerpo: string | null;
}

/** Respuesta de `GET …/<id>/envio_mail`: `nombre_cliente` en ventas, `nombre_proveedor` en compras. */
export interface DatosEnvioMailDocumentoApi {
    para: string | null;
    codigo: string;
    fecha: string;
    nombre_cliente?: string | null;
    nombre_proveedor?: string | null;
    contacto?: string | null;
    plantilla?: PlantillaCorreoDocumentoApi | null;
    plantilla_varias?: PlantillaCorreoDocumentoApi | null;
}

const plantillaDesdeApi = (api: PlantillaCorreoDocumentoApi | null | undefined): PlantillaCorreoDocumento | null =>
    api ? { asunto: api.asunto ?? "", cuerpo: api.cuerpo ?? "" } : null;

export const datosEnvioMailDocumentoDesdeApi = (api: DatosEnvioMailDocumentoApi): DatosEnvioMailDocumento => ({
    para: api.para ?? "",
    codigo: api.codigo,
    fecha: api.fecha,
    nombre: api.nombre_cliente ?? api.nombre_proveedor ?? "",
    contacto: api.contacto ?? "",
    plantilla: plantillaDesdeApi(api.plantilla),
    plantillaVarias: plantillaDesdeApi(api.plantilla_varias),
});

/** Pide los datos del envío por correo de un documento: `url` es `…/<ns>/<doc>/<id>/envio_mail`. */
export const getDatosEnvioMailDocumento = async (url: string, mensajeError: string): Promise<DatosEnvioMailDocumento> =>
    RestAPI.get<{ datos: DatosEnvioMailDocumentoApi }>(url, mensajeError)
        .then((respuesta) => datosEnvioMailDocumentoDesdeApi(respuesta.datos));
