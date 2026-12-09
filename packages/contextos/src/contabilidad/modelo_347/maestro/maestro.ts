import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { Modelo347 } from "../diseño.ts";
import { getModelo347, getModelos347 } from "../infraestructura.ts";
import { ContextoMaestroModelo347, EstadoMaestroModelo347 } from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroModelo347, ContextoMaestroModelo347>;

const conModelos = (fn: ProcesarListaActivaEntidades<Modelo347>) =>
    (ctx: ContextoMaestroModelo347) => ({ ...ctx, modelos: fn(ctx.modelos) });

export const Modelos = accionesListaActivaEntidades(conModelos);

export const recargarModelos: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getModelos347(payload as Criteria);
    return Modelos.recargar(contexto, resultado);
};

export const ampliarModelos: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getModelos347(payload as Criteria);
    return Modelos.ampliar(contexto, resultado);
};

export const incluirModeloCreadoPorId: ProcesarMaestro = async (contexto, payload) => {
    const modelo = await getModelo347(payload as string);
    return {
        ...contexto,
        estado: "INICIAL",
        modelos: {
            ...contexto.modelos,
            lista: [modelo, ...contexto.modelos.lista],
            total: contexto.modelos.total + 1,
            activo: modelo.id,
        },
    };
};
