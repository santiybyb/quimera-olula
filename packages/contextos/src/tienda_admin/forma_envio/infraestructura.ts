import { RestAPI } from "@olula/lib/api/rest_api.ts";
import {
    CambiosFormaEnvioTienda,
    FormaEnvioTienda,
    GetFormaEnvio,
    GetFormasEnvio,
    NuevaFormaEnvioTienda,
    PatchFormaEnvio,
    PostFormaEnvio,
    TipoFormaEnvioTienda,
} from "./diseño.ts";

const baseUrl = "/tienda_admin/forma_envio";

export interface FormaEnvioApi {
    id: number;
    website_id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    tipo: TipoFormaEnvioTienda;
    orden: number;
    activo: boolean;
    entrega_padres: boolean;
}

export const formaEnvioDesdeApi = (api: FormaEnvioApi): FormaEnvioTienda => ({
    id: String(api.id),
    websiteId: api.website_id,
    codigo: api.codigo,
    nombre: api.nombre,
    descripcion: api.descripcion ?? "",
    tipo: api.tipo,
    orden: api.orden,
    activo: api.activo,
    entregaPadres: api.entrega_padres,
});

export const nuevaFormaEnvioAApi = (websiteId: number, n: NuevaFormaEnvioTienda) => ({
    website_id: websiteId,
    tipo: n.tipo,
    codigo: n.codigo.trim(),
    nombre: n.nombre.trim(),
    descripcion: n.descripcion.trim() || null,
    entrega_padres: n.tipo === "RECOGIDA" ? n.entregaPadres : false,
});

export const cambiosFormaEnvioAApi = (c: CambiosFormaEnvioTienda) => {
    const api: Record<string, unknown> = {};
    if (c.nombre !== undefined) api.nombre = c.nombre;
    if (c.descripcion !== undefined) api.descripcion = c.descripcion;
    if (c.orden !== undefined) api.orden = c.orden;
    if (c.activo !== undefined) api.activo = c.activo;
    if (c.entregaPadres !== undefined) api.entrega_padres = c.entregaPadres;
    return api;
};

export const getFormasEnvio: GetFormasEnvio = async (websiteId) =>
    RestAPI.getLista<FormaEnvioTienda, FormaEnvioApi>(
        `${baseUrl}?website_id=${websiteId}`,
        formaEnvioDesdeApi,
        "Error al cargar las formas de envío",
    );

export const getFormaEnvio: GetFormaEnvio = async (id) =>
    RestAPI.getItem<FormaEnvioTienda, FormaEnvioApi>(`${baseUrl}/${id}`, formaEnvioDesdeApi);

export const postFormaEnvio: PostFormaEnvio = async (websiteId, nueva) => {
    const respuesta = await RestAPI.post(
        baseUrl,
        nuevaFormaEnvioAApi(websiteId, nueva),
        "Error al crear la forma de envío",
    );
    return String(respuesta.id);
};

export const patchFormaEnvio: PatchFormaEnvio = async (id, cambios) => {
    await RestAPI.patch(
        `${baseUrl}/${id}`,
        cambiosFormaEnvioAApi(cambios),
        "Error al guardar la forma de envío",
    );
};
