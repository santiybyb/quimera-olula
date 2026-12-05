import { ImprimirEtiquetaMigracion } from "./etiqueta_migracion/imprimir/ImprimirEtiquetaMigracion.tsx";

export class RouterFactoryAlmacenDtsOabe {
    static router = {
        "almacen/etiqueta_migracion": ImprimirEtiquetaMigracion,
    };
}
