import { describe, expect, it } from "vitest";
import { formEtiquetaMigracionVacio, opcionesDesdeForm, validarLote } from "../dominio.ts";
import { urlEtiquetaMigracion } from "../infraestructura.ts";

describe("etiqueta de migración a SGA", () => {
    it("valida el lote con las reglas de GS1", () => {
        expect(validarLote("")).toBe(true);
        expect(validarLote("L-2611/04")).toBe(true);
        expect(validarLote("LO230103010042_000175")).toMatch(/20/);
        expect(validarLote("TAKASAGO 1DF")).toMatch(/caracteres/);
        expect(validarLote("Lote-ñ")).toMatch(/caracteres/);
    });

    it("sin lote ni caducidad no los envía", () => {
        const opciones = opcionesDesdeForm({ ...formEtiquetaMigracionVacio(), articuloId: "10115", cantidad: 4, lote: "  " });
        expect(urlEtiquetaMigracion(opciones)).toBe("/almacen/etiqueta_migracion?articulo_id=10115&cantidad=4&copias=1");
    });

    it("envía lote, caducidad y copias", () => {
        const opciones = opcionesDesdeForm({
            articuloId: "A 1", descripcion: "", lote: " L-1 ", caducidad: "2027-06-30", cantidad: 21.78, copias: 3,
        });
        expect(urlEtiquetaMigracion(opciones)).toBe(
            "/almacen/etiqueta_migracion?articulo_id=A+1&cantidad=21.78&copias=3&lote=L-1&caducidad=2027-06-30"
        );
    });
});
