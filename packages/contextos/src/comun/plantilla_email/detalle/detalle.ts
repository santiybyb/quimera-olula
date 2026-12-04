import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { ejecutarListaProcesos } from "@olula/lib/dominio.ts";
import { PlantillaEmail } from "../diseño.ts";
import { cambiosPlantillaEmail, plantillaEmailVacio } from "../dominio.ts";
import { getPlantillaEmail, patchPlantillaEmail } from "../infraestructura.ts";
import { ContextoDetallePlantillaEmail, EstadoDetallePlantillaEmail } from "./diseño.ts";

type ProcesarDetalle = ProcesarContexto<EstadoDetallePlantillaEmail, ContextoDetallePlantillaEmail>;

const pipePlantillaEmail = ejecutarListaProcesos<EstadoDetallePlantillaEmail, ContextoDetallePlantillaEmail>;

export const contextoDetallePlantillaEmailInicial: ContextoDetallePlantillaEmail = {
    estado: "INICIAL",
    plantillaEmail: plantillaEmailVacio(),
};

export const guardarPlantillaEmail = async (contexto: ContextoDetallePlantillaEmail, plantillaEmail: PlantillaEmail): Promise<void> => {
    const cambios = cambiosPlantillaEmail(contexto.plantillaEmail, plantillaEmail);
    if (Object.keys(cambios).length > 0) {
        await patchPlantillaEmail(plantillaEmail.id, cambios);
    }
};

export const refrescarPlantillaEmail: ProcesarDetalle = async (contexto) => {
    const plantillaEmail = await getPlantillaEmail(contexto.plantillaEmail.id);
    return [{ ...contexto, plantillaEmail }, [["plantilla_email_cambiado", plantillaEmail]]];
};

export const cargarPlantillaEmail: (_: string) => ProcesarDetalle = (id) => async (contexto) => {
    const plantillaEmail = await getPlantillaEmail(id);
    return pipePlantillaEmail(contexto, [async (ctx) => ({ ...ctx, plantillaEmail }), "ABIERTO"]);
};

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const id = payload as string;
    if (id) {
        return cargarPlantillaEmail(id)(contexto);
    }
    return { ...contexto, estado: "INICIAL", plantillaEmail: plantillaEmailVacio() };
};
