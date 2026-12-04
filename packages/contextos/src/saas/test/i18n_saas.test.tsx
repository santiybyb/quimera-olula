import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { LimiteCatalogo } from "../catalogo/diseño.ts";
import { etiquetaCategoria, etiquetaTipoLimite, metaLimite, nuevoLimiteVacio } from "../catalogo/dominio.ts";
import { mensajeIdCatalogo } from "../comun/dominio.ts";
import { etiquetaFiltroModo, resumenLimite } from "../plan/dominio.ts";
import { TabHistorial } from "../tenant/detalle/TabHistorial.tsx";
import { etiquetaEstadoTenant } from "../tenant/dominio.ts";
import { etiquetaEstadoFactura, etiquetaEstadoSuscripcion } from "../tenant/suscripcion/dominio.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

const consultas = { id: "consultas_ia", nombre: "Consultas", unidad: "consultas", tipo: "consumo_mensual" } as LimiteCatalogo;

describe("SaaS en español e inglés", () => {
    test("etiquetas y opciones en el idioma activo", async () => {
        expect(Object.values(etiquetaCategoria)).toEqual(["Módulos", "Plugins", "Servicios"]);
        expect(etiquetaTipoLimite.consumo_mensual).toBe("Consumo mensual");
        expect(etiquetaEstadoTenant.suspendido).toBe("Suspendido");
        await cambiarIdioma("en");
        expect(Object.values(etiquetaCategoria)).toEqual(["Modules", "Plugins", "Services"]);
        expect(etiquetaTipoLimite.consumo_mensual).toBe("Monthly usage");
        expect(Object.values(etiquetaFiltroModo)).toEqual(["All", "Included", "Extra", "Not available"]);
        expect(etiquetaEstadoTenant.suspendido).toBe("Suspended");
        expect(etiquetaEstadoSuscripcion.solo_lectura).toBe("Read-only");
        // Un estado de factura desconocido se muestra tal cual.
        expect(etiquetaEstadoFactura("pagada")).toBe("Paid");
        expect(etiquetaEstadoFactura("otro")).toBe("otro");
    });

    test("validaciones y textos de dominio en el idioma activo", async () => {
        const meta = metaLimite(true, ["usuarios"]);
        expect(meta.campos?.id.validacion?.({ ...nuevoLimiteVacio, id: "usuarios" })).toBe("Ya existe un límite con ese identificador");
        expect(resumenLimite(consultas, { limiteId: "consultas_ia", valor: 1500, ampliable: false })).toBe("1.500 consultas al mes");
        await cambiarIdioma("en");
        expect(meta.campos?.id.validacion?.({ ...nuevoLimiteVacio, id: "usuarios" })).toBe("A limit with that identifier already exists");
        expect(meta.campos?.id.validacion?.({ ...nuevoLimiteVacio, id: "1" })).toBe(mensajeIdCatalogo());
        expect(mensajeIdCatalogo()).toBe("Lowercase letters, digits and _; must start with a letter (2-40 characters)");
        expect(resumenLimite(consultas, { limiteId: "consultas_ia", valor: 1500, ampliable: false })).toBe("1.500 consultas per month");
        expect(resumenLimite(consultas, { limiteId: "consultas_ia", valor: null, ampliable: false })).toBe("Unlimited");
    });

    test("un componente cambia de idioma en caliente", async () => {
        render(<TabHistorial provisiones={[]} />);
        expect(screen.getByText("Sin provisiones registradas.")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("No provisioning recorded.")).toBeInTheDocument();
    });
});
