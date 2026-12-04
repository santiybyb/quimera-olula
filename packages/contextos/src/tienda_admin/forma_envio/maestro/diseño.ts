import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { FormaEnvioTienda } from "../diseño.ts";

export type EstadoMaestroFormaEnvio = "INICIAL" | "CREANDO";

export type ContextoMaestroFormaEnvio = {
    estado: EstadoMaestroFormaEnvio;
    formas: ListaActivaEntidades<FormaEnvioTienda>;
    websiteId: number | null;
};
