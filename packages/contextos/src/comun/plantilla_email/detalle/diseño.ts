import { PlantillaEmail } from "../diseño.ts";

export type EstadoDetallePlantillaEmail = "INICIAL" | "ABIERTO" | "BORRANDO";

export type ContextoDetallePlantillaEmail = {
    estado: EstadoDetallePlantillaEmail;
    plantillaEmail: PlantillaEmail;
};
