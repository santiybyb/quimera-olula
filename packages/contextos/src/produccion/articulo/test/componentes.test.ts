import { beforeEach, describe, expect, it } from "vitest";
import { ComponenteFabricacion } from "../diseño.ts";
import { edicionComponentes, modeloComponente, nuevoComponenteVacio, validarComponente } from "../dominio.ts";
import { componenteAApi } from "../infraestructura.ts";

const conPlugins = (plugins: Record<string, string>) =>
    localStorage.setItem("whoami", JSON.stringify({ plugins }));

describe("componentes del artículo compuesto", () => {
    beforeEach(() => localStorage.clear());

    it("solo se editan con el plugin articulos_compuestos activo", () => {
        expect(edicionComponentes()).toBe(false);
        conPlugins({ articulos_compuestos: "inactivo" });
        expect(edicionComponentes()).toBe(false);
        conPlugins({ articulos_compuestos: "activo" });
        expect(edicionComponentes()).toBe(true);
    });

    it("un componente es otro artículo con cantidad mayor que cero", () => {
        const validar = validarComponente("A1");
        const componente = { ...nuevoComponenteVacio(), componenteArticuloId: "C1" };
        expect(validar(componente)).toBe(true);
        expect(validar({ ...componente, componenteArticuloId: "A1" })).not.toBe(true);
        expect(validar({ ...componente, cantidad: 0 })).not.toBe(true);
        expect(validar({ ...componente, cantidad: -2 })).not.toBe(true);
    });

    it("el modelo del componente parte del componente y se envía en snake_case", () => {
        const c: ComponenteFabricacion = {
            id: "7", articuloId: "C1", descripcion: "Tornillo", cantidad: 4,
            tareaProcesoId: "", tarea: "", codigoTarea: "", porLotes: false,
        };
        const modelo = modeloComponente(c);
        expect(modelo).toEqual({ id: "7", componenteArticuloId: "C1", descripcionComponente: "Tornillo", cantidad: 4 });
        expect(componenteAApi({ ...modelo, cantidad: "2.5" as unknown as number }))
            .toEqual({ componente_articulo_id: "C1", cantidad: 2.5 });
    });
});
