export const menuContabilidad = {
    Contabilidad: { icono: "menu_contabilidad", area: "Finanzas" },
    "Contabilidad/Asientos": { url: "/contabilidad/asiento", regla: "contabilidad.asiento" },
    "Contabilidad/Plantillas de asiento": {
        url: "/contabilidad/plantilla_asiento",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/PGC": { url: "/contabilidad/pgc", regla: "contabilidad.asiento" },
    "Contabilidad/Amortizaciones": {
        url: "/contabilidad/amortizacion",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Informe Amortizaciones": {
        url: "/contabilidad/informe_amortizaciones",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Grupos contables de amortización": {
        url: "/contabilidad/grupo_contable_amortizacion",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Apertura y Cierre de Ejercicio": {
        url: "/contabilidad/ejercicio",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Libro diario": {
        url: "/contabilidad/libro_diario",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Libro mayor": {
        url: "/contabilidad/libro_mayor",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Informe Facturas Emitidas": {
        url: "/contabilidad/libro_facturas_emitidas",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Informe Facturas Recibidas": {
        url: "/contabilidad/libro_facturas_recibidas",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Informe Cuentas Anuales": {
        url: "/contabilidad/cuentas_anuales",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Informe Estado de cambios en el patrimonio neto": {
        url: "/contabilidad/patrimonio_neto",
        regla: "contabilidad.asiento",
    },
    "Contabilidad/Regularización de IVA": { url: "/contabilidad/regularizacion_iva", regla: "contabilidad.asiento" },
    // Modelos fiscales. El grupo solo se ve si tiene alguna entrada visible.
    Modelos: { icono: "menu_fiscalidad", area: "Finanzas" },
    "Modelos/Modelo 347": {
        url: "/contabilidad/modelo_347",
        regla: "contabilidad.modelo_347",
        plugin: "modelo_347",
    },
};
