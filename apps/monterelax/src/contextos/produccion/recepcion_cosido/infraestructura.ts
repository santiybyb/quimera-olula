import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { Criteria } from "@olula/lib/diseño.ts";
import { idFilaTareaCosido } from "./dominio.ts";
import {
    AlbaranCosidoGenerado,
    AlbaranCosidoPrevisto,
    Cosedor,
    EstadoTareaCosido,
    GetCosedores,
    GetTareasCosido,
    PatchRecibirCosido,
    PostGenerarAlbaranesCosido,
    TareaCosido,
} from "./diseño.ts";

const urlRecepcionCosido = "/produccion/recepcion_cosido";
const urlCosedor = "/produccion/cosedor";
const urlUnidadProducto = "/produccion/unidad_producto";
const urlAlbaranCosido = "/produccion/albaran_cosido";

interface TareaCosidoApi {
    id: string;
    modelo: string;
    configuracion: string | null;
    tela_id: string;
    cosedor_id: string;
    cosedor: string;
    proveedor_id: string | null;
    proveedor: string | null;
    precio_cosido: number | null;
    fecha_salida: string | null;
    cosido: boolean;
    fecha_cosido: string | null;
    albaranado: boolean;
    codigo_albaran: string | null;
    estado: EstadoTareaCosido;
}

interface CosedorApi {
    id: string;
    nombre: string;
}

export const tareaCosidoDesdeApi = (t: TareaCosidoApi): TareaCosido => ({
    id: idFilaTareaCosido(t.id, t.cosedor_id),
    unidadId: t.id,
    modelo: t.modelo,
    configuracion: t.configuracion,
    telaId: t.tela_id,
    cosedorId: t.cosedor_id,
    cosedor: t.cosedor,
    proveedorId: t.proveedor_id,
    proveedor: t.proveedor,
    precioCosido: t.precio_cosido,
    fechaSalida: t.fecha_salida,
    cosido: t.cosido,
    fechaCosido: t.fecha_cosido,
    albaranado: t.albaranado,
    codigoAlbaran: t.codigo_albaran,
    estado: t.estado,
});

export const cosedorDesdeApi = (c: CosedorApi): Cosedor => ({
    id: c.id,
    nombre: c.nombre,
});

/** El servidor aplica el filtro fijo de tareas de cosido y, sin orden, ordena por fecha de salida. */
export const getTareasCosido: GetTareasCosido = async (criteria) =>
    RestAPI.getQuery<TareaCosido, TareaCosidoApi>(
        urlRecepcionCosido,
        criteria,
        tareaCosidoDesdeApi
    );

export const getCosedores: GetCosedores = async (texto, id) => {
    const criteria: Criteria = {
        filtro: id ? [["id", "=", id]] : [["nombre", "~", texto]],
        orden: ["nombre"],
        paginacion: { pagina: 1, limite: 50 },
    };
    const respuesta = await RestAPI.getQuery<Cosedor, CosedorApi>(
        urlCosedor,
        criteria,
        cosedorDesdeApi
    );
    return respuesta.datos;
};

export const patchRecibirCosido: PatchRecibirCosido = async (id) => {
    await RestAPI.patch(
        `${urlUnidadProducto}/${id}/recibir_cosido`,
        {},
        "Error al recibir el cosido"
    );
};

interface AlbaranCosidoGeneradoApi {
    id: string;
    codigo: string;
    proveedor_id: string;
    cosedor_id: string;
    unidades: string[];
}

export const albaranCosidoGeneradoDesdeApi = (
    a: AlbaranCosidoGeneradoApi
): AlbaranCosidoGenerado => ({
    id: a.id,
    codigo: a.codigo,
    proveedorId: a.proveedor_id,
    cosedorId: a.cosedor_id,
    unidades: a.unidades,
});

/** El servidor busca el proveedor y la tarifa de cada unidad: solo se envían cosedor y unidades. */
export const postGenerarAlbaranesCosido: PostGenerarAlbaranesCosido = async (albaranes) => {
    const respuesta = (await RestAPI.post(
        `${urlAlbaranCosido}/generar`,
        {
            albaranes: albaranes.map((a: AlbaranCosidoPrevisto) => ({
                cosedor_id: a.cosedorId,
                unidades: a.unidades,
            })),
        },
        "Error al generar los albaranes de cosido"
    )) as unknown as { albaranes: AlbaranCosidoGeneradoApi[] };
    return respuesta.albaranes.map(albaranCosidoGeneradoDesdeApi);
};
