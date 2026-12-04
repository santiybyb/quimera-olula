import { catalogoAsistente } from "#/asistente/vistas/catalogo/catalogo.ts";

// Se leen del catálogo (y no importando cada componente) para respetar el orden de carga real.
const esquema = (nombre: string) => {
    const componente = catalogoAsistente.components.get(nombre);
    if (!componente) throw new Error(`Falta ${nombre} en el catálogo`);
    return componente.schema;
};

// Formas reales que envía el backend (consultas/comun/ia/aplicacion.py). @a2ui 0.10 valida
// las props con estos esquemas y descarta el componente si no encajan.
describe("catálogo del asistente acepta lo que envía el backend", () => {
    test("TarjetaDatos con la entidad como objeto", () => {
        const r = esquema("TarjetaDatos").safeParse({
            columnas: [{ id: "nombre", cabecera: "Nombre", prioridad: "alta" }],
            datos: { id: "P00004", nombre: "ECONORTE", id_fiscal: "B00000000" },
        });
        expect(r.success).toBe(true);
    });

    test("TarjetaResultado con contexto anidado en la acción", () => {
        const r = esquema("TarjetaResultado").safeParse({
            titulo: "Pedido creado",
            accion: { event: { name: "navegar", context: { ruta: "/ventas/pedido", parametros: { id: "1" } } } },
        });
        expect(r.success).toBe(true);
    });

    test("Tabla con filas como lista de objetos", () => {
        const r = esquema("Tabla").safeParse({
            columnas: [{ id: "id", cabecera: "Código" }],
            filas: [{ id: "A1" }],
        });
        expect(r.success).toBe(true);
    });
});
