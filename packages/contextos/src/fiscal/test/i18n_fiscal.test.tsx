import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { metaDatosSecuencia } from "../ejercicio/dominio.ts";
import { REGIMENES_IVA } from "../grupo_iva_negocio/regimenes.ts";
import { CamposImpuesto } from "../impuesto/CamposImpuesto.tsx";
import { configImpuesto } from "../impuesto/dominio.ts";
import { SUBCUENTAS_VENTAS, textoTipoBienes } from "../impuesto/subcuentas.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Fiscalidad en español e inglés", () => {
    test("la configuración del maestro y sus columnas se traducen al leerlas", async () => {
        expect(configImpuesto.titulo).toBe("Impuestos");
        expect(configImpuesto.metaTabla.map((c) => c.cabecera)).toEqual(
            ["Código", "Descripción", "% IVA", "% Recargo", "Tipo de bienes"]);
        await cambiarIdioma("en");
        expect(configImpuesto.titulo).toBe("Taxes");
        expect(configImpuesto.confirmacion?.pregunta).toBe("Do you want to set the association automatically now?");
        expect(SUBCUENTAS_VENTAS[0].etiqueta).toBe("Output VAT (IVAREP)");
    });

    test("opciones: se traduce lo que se ve, el valor guardado no cambia", async () => {
        await cambiarIdioma("en");
        expect(REGIMENES_IVA[3]).toEqual({ valor: "U.E.", descripcion: "EU" });
        expect(textoTipoBienes("De Inversion")).toBe("Capital goods");
        expect(textoTipoBienes("Otro")).toBe("Otro");
    });

    test("validaciones con datos en el idioma activo", async () => {
        const datos = { descripcion: "", valor: "-1", valorout: "", valorini: "" };
        expect(metaDatosSecuencia.validacion?.(datos)).toBe("El valor debe ser un número entero no negativo");
        await cambiarIdioma("en");
        expect(metaDatosSecuencia.validacion?.(datos)).toBe("The value must be a non-negative integer");
    });

    test("un formulario cambia de idioma en caliente", async () => {
        const uiProps = (campo: string) => ({ nombre: campo, valor: "", onChange: () => {} });
        render(<CamposImpuesto uiProps={uiProps as never} />);
        expect(screen.getByText("Contabilidad Compras")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Purchase accounting")).toBeInTheDocument();
    });
});
