import { DECIMALES_COSTE } from "./comun/dominio.ts";
import { menuCompras } from "./menu.ts";

export class FactoryComprasOlula {
    static menu = menuCompras;
    /** Decimales del coste unitario de las líneas de compra y del coste por proveedor. */
    static decimales_coste = DECIMALES_COSTE;
}
