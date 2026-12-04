import { FactoryOlula } from "@olula/olula/factory.ts";
import { FactoryAlmacenLascunas } from "./contextos/almacen/factory.ts";

/** Las Cunas: la app olula completa con sus sobrecargas (lotes, recultivo…). */
export class FactoryLascunas extends FactoryOlula {
    Almacen = FactoryAlmacenLascunas;
}

export default FactoryLascunas;
