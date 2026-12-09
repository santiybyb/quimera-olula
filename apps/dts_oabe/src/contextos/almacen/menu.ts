import { menuAlmacen as menuAlmacenOlula } from "#/almacen/menu.ts";

export const menuAlmacen = {
    "Almacén": { icono: "menu_almacen", area: "Operaciones" },
    "Almacén/Etiquetas de migración a SGA": {
        alias: ["GS1", "etiquetas provisionales"],
        url: "/almacen/etiqueta_migracion",
        regla: "almacen.lote",
    },
    // Tipos de ubicación, tipos de caja, clases de almacenamiento e impresoras de etiquetas.
    "Almacén/Configuración": menuAlmacenOlula["Almacén/Configuración"],
};
