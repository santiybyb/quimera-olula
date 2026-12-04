export const menuEmpresa = {
    "Empresa": { icono: "menu_empresa", area: "Organización" },
    "Empresa/Empresas": { url: "/empresa/empresa", regla: "empresa.empresa.leer" },
    "Empresa/Calendarios": { alias: ["festivos", "días laborables"], url: "/empresa/calendario", regla: "empresa.calendario.leer" },
    "Empresa/Turnos": { alias: ["horarios", "franjas"], url: "/empresa/turno", regla: "empresa.turno.leer" },
    "Empresa/Centros de trabajo": { alias: ["sedes", "delegaciones"], url: "/empresa/centro_trabajo", regla: "empresa.centro_trabajo.leer" },
    "Empresa/Configuración": { alias: ["grupo de IVA de negocio", "IVA por defecto"], url: "/empresa/config", regla: "empresa.config" },
};
