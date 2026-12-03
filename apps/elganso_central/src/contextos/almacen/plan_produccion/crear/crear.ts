import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.ts";
import { NuevoPlanProduccion } from "../diseño.ts";
import { ALMACEN_DEFECTO, hoy, unMesDespues } from "../dominio.ts";

export const LONGITUD_MAXIMA_CODIGO = 12;

export const metaNuevoPlanProduccion: MetaModelo<NuevoPlanProduccion> = {
    campos: {
        id: {
            requerido: true,
            validacion: (m) => stringNoVacio(m.id) && m.id.length <= LONGITUD_MAXIMA_CODIGO,
        },
        descripcion: { requerido: true, validacion: (m) => stringNoVacio(m.descripcion) },
        fecha: { requerido: true, validacion: (m) => stringNoVacio(m.fecha) },
        fechaSolicitada: { requerido: false },
        fechaProveedor: { requerido: false },
        proveedorId: { requerido: false },
        almacenId: { requerido: true, validacion: (m) => stringNoVacio(m.almacenId ?? "") },
    },
};

/** Por defecto fecha y fecha solicitada son hoy; la del proveedor, dentro de un mes; el almacén, AWEB. */
export const nuevoPlanProduccionInicial = (): NuevoPlanProduccion => {
    const fecha = hoy();
    return {
        id: "", descripcion: "", fecha, fechaSolicitada: fecha, fechaProveedor: unMesDespues(fecha),
        proveedorId: null, nombreProveedor: null,
        almacenId: ALMACEN_DEFECTO, nombreAlmacen: null,
    };
};
