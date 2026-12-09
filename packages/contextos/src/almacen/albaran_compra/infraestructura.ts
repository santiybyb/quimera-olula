import { RestAPI } from "@olula/lib/api/rest_api.js";
import { tAlmacen } from "../i18n/index.ts";
import {
    NuevoMovimientoLoteCompra,
    PostBorrarMovimientoLoteCompra,
    PostCrearMovimientoLoteCompra,
} from "./diseño.ts";

const baseUrl = `/almacen/albaran_compra`;

interface NuevoMovimientoLoteCompraApi {
    lote_id: string;
    cantidad: number;
    caducidad?: string;
    fecha_disponible?: string;
}

export const nuevoMovimientoLoteCompraAApi = (m: NuevoMovimientoLoteCompra): NuevoMovimientoLoteCompraApi => ({
    lote_id: m.loteId.trim(),
    cantidad: m.cantidad,
    ...(m.caducidad ? { caducidad: m.caducidad } : {}),
    ...(m.fechaDisponible ? { fecha_disponible: m.fechaDisponible } : {}),
});

/** Si el lote no existe, el servidor lo da de alta con el movimiento. */
export const postCrearMovimientoLoteCompra: PostCrearMovimientoLoteCompra = async (albaranId, lineaId, movimiento) => {
    await RestAPI.patch(
        `${baseUrl}/${albaranId}/linea/${lineaId}/crear_movimiento_lote`,
        nuevoMovimientoLoteCompraAApi(movimiento),
        tAlmacen("albaran_compra.errorAlAnadirElLote")
    );
};

export const postBorrarMovimientoLoteCompra: PostBorrarMovimientoLoteCompra = async (albaranId, lineaId, movimientoId) => {
    await RestAPI.patch(
        `${baseUrl}/${albaranId}/linea/${lineaId}/borrar_movimiento_lote`,
        { movimiento_id: movimientoId },
        tAlmacen("albaran_compra.errorAlQuitarElLote")
    );
};
