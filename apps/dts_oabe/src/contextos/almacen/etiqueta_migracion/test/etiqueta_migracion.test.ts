import { describe, expect, it } from "vitest";
import { avisoImpresion, formEtiquetaMigracionVacio, opcionesDesdeForm, validarLote } from "../dominio.ts";
import { urlEtiquetaMigracion } from "../infraestructura.ts";

describe("etiqueta de migración a SGA", () => {
    it("valida el lote con las reglas de GS1", () => {
        expect(validarLote("")).toBe(true);
        expect(validarLote("L-2611/04")).toBe(true);
        expect(validarLote("LO230103010042_000175")).toMatch(/20/);
        expect(validarLote("TAKASAGO 1DF")).toMatch(/caracteres/);
        expect(validarLote("Lote-ñ")).toMatch(/caracteres/);
    });

    it("un campo de texto vaciado (null) cuenta como vacío", () => {
        expect(validarLote(null)).toBe(true);
        const opciones = opcionesDesdeForm({ ...formEtiquetaMigracionVacio(), articuloId: "10115", cantidad: 4, lote: null });
        expect(opciones.lote).toBeNull();
    });

    it("sin lote ni caducidad no los envía", () => {
        const opciones = opcionesDesdeForm({ ...formEtiquetaMigracionVacio(), articuloId: "10115", cantidad: 4, lote: "  " });
        expect(urlEtiquetaMigracion(opciones)).toBe("/almacen/etiqueta_migracion?articulo_id=10115&cantidad=4&copias=1");
    });

    it("envía la caducidad del selector de fecha (un Date) como AAAA-MM-DD de su día local", () => {
        const opciones = opcionesDesdeForm({
            ...formEtiquetaMigracionVacio(), articuloId: "90069", cantidad: 12,
            caducidad: new Date(2027, 1, 20) as unknown as string,
        });
        expect(opciones.caducidad).toBe("2027-02-20");
    });

    it("envía lote, caducidad y copias", () => {
        const opciones = opcionesDesdeForm({
            articuloId: "A 1", descripcion: "", lote: " L-1 ", caducidad: "2027-06-30", cantidad: 21.78, copias: 3,
        });
        expect(urlEtiquetaMigracion(opciones)).toBe(
            "/almacen/etiqueta_migracion?articulo_id=A+1&cantidad=21.78&copias=3&lote=L-1&caducidad=2027-06-30"
        );
    });

    it("el aviso de impresión dice qué cajas se han reservado", () => {
        expect(avisoImpresion(["BX-000123"], "PC45D")).toBe("Enviada a PC45D la etiqueta de la caja BX-000123.");
        expect(avisoImpresion(["BX-000123", "BX-000124", "BX-000125"], "PC45D"))
            .toBe("Enviadas a PC45D 3 etiquetas: cajas BX-000123 a BX-000125.");
    });
});
