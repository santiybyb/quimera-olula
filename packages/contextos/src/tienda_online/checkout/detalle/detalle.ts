import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { obtenerCarrito, obtenerToken, olvidarCarrito, recargarCarrito } from "../../comun/carrito_store.ts";
import { codigoStoreViewActivo } from "../../comun/storeview.ts";
import { getCuenta, getPaises } from "../../cuenta/infraestructura.ts";
import { DatosCheckout } from "../diseño.ts";
import {
    aplicarDireccionCuenta,
    clavePagoEnCurso,
    datosConCuenta,
    dedicatoriaPendiente,
    erroresCheckout,
    idDireccionCuentaDe,
    TipoDireccionCheckout,
} from "../dominio.ts";
import {
    datosCheckoutAApi,
    patchDatosCheckout,
    postConfirmarPedido,
    postIniciarPago,
} from "../infraestructura.ts";
import { redirigirA } from "../navegacion.ts";
import { ContextoCheckout, EstadoCheckout } from "./diseño.ts";

type ProcesarCheckout = ProcesarContexto<EstadoCheckout, ContextoCheckout>;

const NO_DISPONIBLE = "Este carrito ya no está disponible";
const PAGO_FALLIDO = "No se ha podido iniciar el pago. Inténtalo de nuevo.";
const CONFIRMACION_FALLIDA = "No se ha podido confirmar el pedido. Inténtalo de nuevo.";

const estadoDe = (e: unknown): number | undefined => (e as { estado?: number })?.estado;

const textoDe = (e: unknown): string =>
    (e as { descripcion?: string })?.descripcion ?? "No se han podido guardar los datos";

const carritoPerdido = (e: unknown): boolean => estadoDe(e) === 404 || estadoDe(e) === 409;

export const contextoCheckoutInicial = (datos: DatosCheckout): ContextoCheckout => ({
    estado: "DATOS",
    datos,
    errores: {},
    error: null,
    cuentaCargada: false,
    cuenta: null,
    paises: [],
    idDireccionFacturacion: null,
    idDireccionEnvio: null,
});

export const cargarCuenta: ProcesarCheckout = async (contexto) => {
    const [cuenta, paises] = await Promise.all([
        getCuenta().catch(() => null),
        getPaises().catch(() => []),
    ]);
    if (!cuenta) return { ...contexto, cuentaCargada: true, paises };

    const datos = datosConCuenta(contexto.datos, cuenta);
    return {
        ...contexto,
        cuentaCargada: true,
        cuenta,
        paises,
        datos,
        idDireccionFacturacion: idDireccionCuentaDe(cuenta, datos.direccionFacturacion),
        idDireccionEnvio: idDireccionCuentaDe(cuenta, datos.direccionEnvio),
    };
};

export const elegirDireccion: ProcesarCheckout = async (contexto, payload) => {
    const { tipo, id } = payload as { tipo: TipoDireccionCheckout; id: string | null };
    if (!contexto.cuenta) return contexto;
    return {
        ...contexto,
        datos: aplicarDireccionCuenta(contexto.datos, contexto.cuenta, tipo, id),
        errores: {},
        idDireccionFacturacion: tipo === "facturacion" ? id : contexto.idDireccionFacturacion,
        idDireccionEnvio: tipo === "envio" ? id : contexto.idDireccionEnvio,
    };
};

export const cambiarDatos: ProcesarCheckout = async (contexto, payload) => ({
    ...contexto,
    datos: payload as DatosCheckout,
    errores: {},
    error: null,
});

export const volverADatos: ProcesarCheckout = async (contexto) => ({
    ...contexto,
    estado: "DATOS",
    error: null,
});

export const guardarDatos: ProcesarCheckout = async (contexto) => {
    const errores = erroresCheckout(contexto.datos);
    if (Object.keys(errores).length > 0)
        return { ...contexto, estado: "DATOS", errores, error: null };

    const token = obtenerToken();
    if (!token) return { ...contexto, estado: "DATOS", errores: {}, error: NO_DISPONIBLE };

    try {
        await patchDatosCheckout(token, datosCheckoutAApi(contexto.datos));
    } catch (e) {
        if (carritoPerdido(e)) {
            olvidarCarrito();
            return { ...contexto, estado: "DATOS", errores: {}, error: NO_DISPONIBLE };
        }
        return { ...contexto, estado: "DATOS", errores: {}, error: textoDe(e) };
    }

    await recargarCarrito().catch(() => undefined);
    return { ...contexto, estado: "REVISION", errores: {}, error: null };
};

const guardarDedicatoria = async (
    contexto: ContextoCheckout,
    token: string,
): Promise<ContextoCheckout | null> => {
    if (!dedicatoriaPendiente(contexto.datos, obtenerCarrito())) return null;
    try {
        await patchDatosCheckout(token, datosCheckoutAApi(contexto.datos));
    } catch (e) {
        if (carritoPerdido(e)) {
            olvidarCarrito();
            return { ...contexto, estado: "REVISION", error: NO_DISPONIBLE };
        }
        return { ...contexto, estado: "REVISION", error: textoDe(e) };
    }
    return null;
};

export const iniciarPago: ProcesarCheckout = async (contexto) => {
    const token = obtenerToken();
    if (!token) return { ...contexto, estado: "REVISION", error: PAGO_FALLIDO };

    const fallo = await guardarDedicatoria(contexto, token);
    if (fallo) return fallo;

    let url: string;
    try {
        url = await postIniciarPago(token);
    } catch (e) {
        if (estadoDe(e) === 400) {
            await recargarCarrito().catch(() => undefined);
            return { ...contexto, estado: "DATOS", error: textoDe(e) };
        }
        if (carritoPerdido(e)) olvidarCarrito();
        return { ...contexto, estado: "REVISION", error: PAGO_FALLIDO };
    }

    sessionStorage.setItem(clavePagoEnCurso(codigoStoreViewActivo() ?? ""), token);
    redirigirA(url);
    return { ...contexto, estado: "REDIRIGIENDO", error: null };
};

export const confirmarPedido: ProcesarCheckout = async (contexto) => {
    const token = obtenerToken();
    if (!token) return { ...contexto, estado: "REVISION", error: CONFIRMACION_FALLIDA };

    const fallo = await guardarDedicatoria(contexto, token);
    if (fallo) return fallo;

    try {
        await postConfirmarPedido(token);
    } catch (e) {
        if (estadoDe(e) === 400) {
            await recargarCarrito().catch(() => undefined);
            return { ...contexto, estado: "DATOS", error: textoDe(e) };
        }
        if (carritoPerdido(e)) olvidarCarrito();
        return { ...contexto, estado: "REVISION", error: CONFIRMACION_FALLIDA };
    }

    sessionStorage.setItem(clavePagoEnCurso(codigoStoreViewActivo() ?? ""), token);
    redirigirA("/checkout/ok");
    return { ...contexto, estado: "CONFIRMADO_OK", error: null };
};
