import { FactoryComprasOlula } from '#/compras/factory.ts';

/**
 * Compras de tecmaq: el coste unitario de las líneas de pedido, albarán y factura de proveedor
 * y el coste por proveedor de los artículos van con 4 decimales, como en su Eneboo (fun_tecmaq).
 */
export class FactoryComprasTecmaq extends FactoryComprasOlula {
    static override decimales_coste = 4;
}
