import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { PlantillaEmail } from "../diseño.ts";
import { getPlantillaEmail, getPlantillasEmailMaestro } from "../infraestructura.ts";
import { ContextoMaestroPlantillaEmail, EstadoMaestroPlantillaEmail } from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroPlantillaEmail, ContextoMaestroPlantillaEmail>;

const conPlantillasEmail = (fn: ProcesarListaActivaEntidades<PlantillaEmail>) =>
    (ctx: ContextoMaestroPlantillaEmail) => ({
        ...ctx,
        plantillasEmail: fn(ctx.plantillasEmail),
    });

export const PlantillasEmail = accionesListaActivaEntidades(conPlantillasEmail);

export const recargarPlantillasEmail: ProcesarMaestro = async (contexto, payload) => {
    const criteria = (payload as Criteria | undefined) ?? contexto.plantillasEmail.criteria;
    const resultado = await getPlantillasEmailMaestro(criteria);
    return PlantillasEmail.recargar(contexto, resultado);
};

export const ampliarPlantillasEmail: ProcesarMaestro = async (contexto, payload) => {
    const resultado = await getPlantillasEmailMaestro(payload as Criteria);
    return PlantillasEmail.ampliar(contexto, resultado);
};

export const incluirPlantillaEmailCreadoPorId: ProcesarMaestro = async (contexto, payload) => {
    const plantillaEmail = await getPlantillaEmail(payload as string);
    return {
        ...contexto,
        estado: "INICIAL",
        plantillasEmail: {
            ...contexto.plantillasEmail,
            lista: [plantillaEmail, ...contexto.plantillasEmail.lista],
            total: contexto.plantillasEmail.total + 1,
            activo: plantillaEmail.id,
        },
    };
};
