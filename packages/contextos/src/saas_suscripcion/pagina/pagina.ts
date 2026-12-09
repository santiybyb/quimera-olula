import { whoAmI, whoAmIStorage } from "#/auth/login/infraestructura.ts";
import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { ContextoPaginaSuscripcion, EstadoPaginaSuscripcion, NuevoMandato, Objetivo } from "../diseño.ts";
import { fechaCorta, RUTA_SUSCRIPCION, urlsRetornoPago } from "../dominio.ts";
import {
    getCatalogo, getMiSuscripcion, postCambiar, postCancelar, postMandatoSepa, postPagar, postPortal,
} from "../infraestructura.ts";
import { tSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

type ProcesarPagina = ProcesarContexto<EstadoPaginaSuscripcion, ContextoPaginaSuscripcion>;

export const contextoPaginaInicial: ContextoPaginaSuscripcion = {
    estado: "CARGANDO",
    mi: null,
    catalogo: null,
    error: "",
    aviso: "",
};

const mensajeDe = (e: unknown): string => {
    const err = e as { descripcion?: string; message?: string } | null;
    return err?.descripcion || err?.message || tSuscripcion("pagina.noSeHaPodidoCargar");
};

/** El aviso global y las reglas dependen de whoami: se refresca tras cada cambio (si falla, se ignora). */
const refrescarWhoami = async () => {
    try {
        whoAmIStorage.actualizar(await whoAmI());
    } catch {
        // El siguiente refresco periódico de la sesión lo corregirá.
    }
};

const redirigir = (url: string) => window.location.assign(url);

const cargarDatos = async (ctx: ContextoPaginaSuscripcion): Promise<ContextoPaginaSuscripcion> => {
    const [mi, catalogo] = await Promise.all([getMiSuscripcion(), getCatalogo()]);
    return {
        ...ctx, mi, catalogo, error: "",
        estado: mi.suscripcion && mi.plan ? "ABIERTA" : "SIN_SUSCRIPCION",
    };
};

/** Carga inicial o recarga. El payload opcional es el resultado del pago al volver de la pasarela. */
const cargarContexto = async (
    ctx: ContextoPaginaSuscripcion, pago?: "ok" | "cancelado",
): Promise<ContextoPaginaSuscripcion> => {
    try {
        const nuevo = await cargarDatos(ctx);
        if (pago === "ok") {
            await refrescarWhoami();
            return {
                ...nuevo,
                aviso: tSuscripcion("pagina.pagoCompletado"),
            };
        }
        if (pago === "cancelado") {
            return { ...nuevo, aviso: tSuscripcion("pagina.pagoCancelado") };
        }
        return nuevo;
    } catch (e) {
        return { ...ctx, estado: "ERROR", error: mensajeDe(e) };
    }
};

export const cargar: ProcesarPagina = async (ctx, payload) =>
    cargarContexto(ctx, payload as "ok" | "cancelado" | undefined);

/** Recarga tras una operación; si la recarga falla se muestra el error de carga. */
const recargarConAviso = async (ctx: ContextoPaginaSuscripcion, aviso: string) => {
    await refrescarWhoami();
    const nuevo = await cargarContexto(ctx);
    return nuevo.estado === "ERROR" ? nuevo : { ...nuevo, aviso };
};

export const iniciarPago: ProcesarPagina = async (ctx) => {
    const { ok, cancelado } = urlsRetornoPago(window.location.origin);
    const r = await postPagar(ok, cancelado);
    if (r.url) {
        redirigir(r.url);
        return { ...ctx, aviso: tSuscripcion("pagina.llevandoAPasarela") };
    }
    if (r.necesitaMandato) return { ...ctx, estado: "PIDIENDO_MANDATO" };
    return recargarConAviso(ctx, tSuscripcion("pagina.metodoPagoGuardado"));
};

export const abrirPortal: ProcesarPagina = async (ctx) => {
    const url = await postPortal(`${window.location.origin}${RUTA_SUSCRIPCION}`);
    if (url) {
        redirigir(url);
        return { ...ctx, aviso: tSuscripcion("pagina.llevandoAPortal") };
    }
    return { ...ctx, aviso: tSuscripcion("pagina.sinPortal") };
};

export const aplicarCambio: ProcesarPagina = async (ctx, payload) => {
    const resultado = await postCambiar(payload as Objetivo);
    const efecto = resultado.presupuesto.efecto === "inmediato"
        ? tSuscripcion("pagina.planCambiado")
        : tSuscripcion("pagina.cambioSeAplicara", { fecha: fechaCorta(resultado.presupuesto.fechaEfecto) });
    const nuevo = await recargarConAviso(ctx, efecto);
    return resultado.requierePago && nuevo.estado === "ABIERTA"
        ? iniciarPago({ ...nuevo, aviso: tSuscripcion("pagina.faltaMetodoPago", { efecto }) })
        : nuevo;
};

export const guardarMandato: ProcesarPagina = async (ctx, payload) => {
    await postMandatoSepa(payload as NuevoMandato);
    return recargarConAviso({ ...ctx, estado: "ABIERTA" }, tSuscripcion("pagina.domiciliacionGuardada"));
};

export const cancelarSuscripcion: ProcesarPagina = async (ctx) => {
    await postCancelar(true);
    const fin = ctx.mi?.suscripcion?.finPeriodo;
    return recargarConAviso({ ...ctx, estado: "ABIERTA" },
        fin ? tSuscripcion("pagina.canceladaConAcceso", { fecha: fechaCorta(fin) }) : tSuscripcion("pagina.cancelada"));
};

export const reanudarSuscripcion: ProcesarPagina = async (ctx) => {
    await postCancelar(false);
    return recargarConAviso(ctx, tSuscripcion("pagina.reanudada"));
};

export const cerrarAviso: ProcesarPagina = async (ctx) => ({ ...ctx, aviso: "" });
