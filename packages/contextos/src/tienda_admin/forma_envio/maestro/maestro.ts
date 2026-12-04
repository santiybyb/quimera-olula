import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { FormaEnvioTienda } from "../diseño.ts";
import { getFormaEnvio, getFormasEnvio } from "../infraestructura.ts";
import { ContextoMaestroFormaEnvio, EstadoMaestroFormaEnvio } from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroFormaEnvio, ContextoMaestroFormaEnvio>;

const conFormas = (fn: ProcesarListaActivaEntidades<FormaEnvioTienda>) =>
    (ctx: ContextoMaestroFormaEnvio) => ({ ...ctx, formas: fn(ctx.formas) });

export const Formas = accionesListaActivaEntidades(conFormas);

export const cambiarWebsite: ProcesarMaestro = async (contexto, payload) => ({
    ...contexto,
    websiteId: payload as number,
    formas: { ...contexto.formas, activo: undefined },
});

export const recargarFormas: ProcesarMaestro = async (contexto) => {
    if (contexto.websiteId === null) return contexto;
    const lista = await getFormasEnvio(contexto.websiteId);
    return Formas.recargar(contexto, { datos: lista, total: lista.length });
};

export const incluirFormaCreadaPorId: ProcesarMaestro = async (contexto, payload) => {
    const forma = await getFormaEnvio(payload as string);
    return {
        ...contexto,
        estado: "INICIAL",
        formas: {
            ...contexto.formas,
            lista: [...contexto.formas.lista, forma],
            total: contexto.formas.total + 1,
            activo: forma.id,
        },
    };
};
