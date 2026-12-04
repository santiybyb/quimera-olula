import { Modelo347 } from "../diseño.ts";

export type EstadoDetalleModelo347 = "INICIAL" | "ABIERTO" | "BORRANDO" | "CONFIRMANDO_CALCULO";

export type ContextoDetalleModelo347 = {
    estado: EstadoDetalleModelo347;
    modelo: Modelo347;
};
