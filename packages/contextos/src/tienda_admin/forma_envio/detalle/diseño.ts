import { FormaEnvioTienda } from "../diseño.ts";

export type EstadoDetalleFormaEnvio = "INICIAL" | "ABIERTO";

export type ContextoDetalleFormaEnvio = {
    estado: EstadoDetalleFormaEnvio;
    forma: FormaEnvioTienda;
};
