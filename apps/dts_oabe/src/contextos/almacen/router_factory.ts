import { MaestroConDetalleClaseAlmacenamiento } from "#/almacen/clase_almacenamiento/maestro/MaestroConDetalleClaseAlmacenamiento.tsx";
import { ConfiguracionAlmacen } from "#/almacen/configuracion/ConfiguracionAlmacen.tsx";
import { MaestroConDetalleImpresora } from "#/almacen/impresora/maestro/MaestroConDetalleImpresora.tsx";
import { MaestroConDetalleTipoCaja } from "#/almacen/tipo_caja/vistas/maestro/MaestroConDetalleTipoCaja.tsx";
import { MaestroConDetalleTipoUbicacion } from "#/almacen/tipo_ubicacion/maestro/MaestroConDetalleTipoUbicacion.tsx";
import { ImprimirEtiquetaMigracion } from "./etiqueta_migracion/imprimir/ImprimirEtiquetaMigracion.tsx";

export class RouterFactoryAlmacenDtsOabe {
    static router = {
        "almacen/etiqueta_migracion": ImprimirEtiquetaMigracion,
        "almacen/configuracion": ConfiguracionAlmacen,
        // Rutas de cada tabla de la configuración, para los enlaces a su ficha (↗).
        "almacen/tipos_ubicacion": MaestroConDetalleTipoUbicacion,
        "almacen/tipos_caja": MaestroConDetalleTipoCaja,
        "almacen/clases_almacenamiento": MaestroConDetalleClaseAlmacenamiento,
        "almacen/impresoras": MaestroConDetalleImpresora,
    };
}
