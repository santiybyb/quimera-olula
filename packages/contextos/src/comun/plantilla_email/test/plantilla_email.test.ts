import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { afterEach, describe, expect, test } from "vitest";
import {
    cambiosPlantillaEmail,
    DOCUMENTOS_PLANTILLA_EMAIL,
    etiquetaDocumentoPlantillaEmail,
    etiquetaPlantillaEmail,
    metaNuevoPlantillaEmail,
    opcionesDocumentoPlantillaEmail,
    plantillaEmailVacio,
} from "../dominio.ts";
import { cambiosPlantillaEmailAApi, plantillaEmailDesdeApi } from "../infraestructura.ts";

afterEach(async () => {
    await cambiarIdioma("es");
    localStorage.clear();
});

describe("plantillas de email (plantillasemail)", () => {
    test("plantillaEmailDesdeApi pasa el id a texto y los nulos a vacío", () => {
        const plantilla = plantillaEmailDesdeApi({ id: 3, nombre: "Facturas", documento: "Facturas cliente", asunto: null, cuerpo: null });
        expect(plantilla).toEqual({ id: "3", nombre: "Facturas", documento: "Facturas cliente", asunto: "", cuerpo: "" });
        expect(etiquetaPlantillaEmail(plantilla)).toBe("Facturas");
    });

    test("cambios a la API: recorta nombre y asunto, respeta el cuerpo", () => {
        expect(cambiosPlantillaEmailAApi({ nombre: " A ", asunto: " Factura %CODIGO% ", cuerpo: "Hola\n\n" }))
            .toEqual({ nombre: "A", asunto: "Factura %CODIGO%", cuerpo: "Hola\n\n" });
        expect(cambiosPlantillaEmailAApi({ documento: "Pedidos cliente" })).toEqual({ documento: "Pedidos cliente" });
    });

    test("detecta solo lo editado", () => {
        const previa = { ...plantillaEmailVacio(), id: "1", nombre: "A" };
        expect(cambiosPlantillaEmail(previa, previa)).toEqual({});
        expect(cambiosPlantillaEmail(previa, { ...previa, cuerpo: "x", documento: "Facturas cliente" }))
            .toEqual({ cuerpo: "x", documento: "Facturas cliente" });
    });

    test("todos los campos son obligatorios; nombre ≤ 30 y asunto ≤ 60", () => {
        const campos = metaNuevoPlantillaEmail.campos ?? {};
        expect(Object.entries(campos).filter(([, c]) => c?.requerido).map(([k]) => k))
            .toEqual(["nombre", "documento", "asunto", "cuerpo"]);
        expect(campos.nombre?.maximo).toBe(30);
        expect(campos.asunto?.maximo).toBe(60);
    });
});

describe("documento", () => {
    test("las opciones guardan los valores de Eneboo y muestran el texto traducido", async () => {
        const opciones = opcionesDocumentoPlantillaEmail();
        expect(opciones.map((o) => o.valor)).toEqual([
            "Facturas cliente", "Varias facturas cliente", "Albaranes cliente", "Pedidos cliente",
            "Presupuestos cliente", "Facturas proveedor", "Albaranes proveedor", "Pedidos proveedor",
        ]);
        expect(opciones[1].descripcion).toBe("Varias facturas de cliente");
        await cambiarIdioma("en");
        expect(etiquetaDocumentoPlantillaEmail("Varias facturas cliente")).toBe("Multiple customer invoices");
    });

    test("cada documento tiene texto en es y en", async () => {
        for (const valor of Object.keys(DOCUMENTOS_PLANTILLA_EMAIL)) {
            expect(etiquetaDocumentoPlantillaEmail(valor)).not.toContain("plantillaEmail.");
        }
        await cambiarIdioma("en");
        for (const valor of Object.keys(DOCUMENTOS_PLANTILLA_EMAIL)) {
            expect(etiquetaDocumentoPlantillaEmail(valor)).not.toContain("plantillaEmail.");
        }
    });

    test("un valor desconocido se muestra tal cual", () => {
        expect(etiquetaDocumentoPlantillaEmail("Otro")).toBe("Otro");
    });
});
