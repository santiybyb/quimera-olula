import { MaestroRecepcionCosido } from "./recepcion_cosido/maestro/MaestroRecepcionCosido.tsx";
import { MaestroFamiliasLectra } from "./familia_lectra/maestro/MaestroFamiliasLectra.tsx";

export class RouterFactoryProduccionMonterelax {
    static router = {
        "produccion/familia_lectra": MaestroFamiliasLectra,
        "recepcioncosido": MaestroRecepcionCosido,
    }
}
