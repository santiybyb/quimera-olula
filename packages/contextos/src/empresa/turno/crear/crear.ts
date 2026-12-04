import { MetaModelo } from "@olula/lib/dominio.js";
import { NuevoTurno } from "../diseño.js";

export const metaNuevoTurno: MetaModelo<NuevoTurno> = {
    campos: {
        descripcion: { requerido: true },
        empresaId: { requerido: false },
    },
};

export const nuevoTurnoInicial = (): NuevoTurno => ({
    descripcion: "",
    empresaId: "",
});
