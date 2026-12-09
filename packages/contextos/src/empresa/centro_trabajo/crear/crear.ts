import { MetaModelo } from "@olula/lib/dominio.js";
import { NuevoCentroTrabajo } from "../diseño.js";

export const metaNuevoCentroTrabajo: MetaModelo<NuevoCentroTrabajo> = {
    campos: {
        descripcion: { requerido: true },
        empresaId: { requerido: true },
        calendarioId: { requerido: false },
        nombreVia: { requerido: true },
        codPostal: { requerido: false },
        ciudad: { requerido: true },
        provincia: { requerido: false },
        paisId: { requerido: false },
    },
};

export const nuevoCentroTrabajoInicial = (): NuevoCentroTrabajo => ({
    descripcion: "",
    empresaId: "",
    calendarioId: "",
    nombreVia: "",
    codPostal: "",
    ciudad: "",
    provinciaId: "",
    provincia: "",
    paisId: "",
});
