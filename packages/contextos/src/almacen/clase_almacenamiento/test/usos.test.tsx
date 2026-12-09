import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("#/almacen/articulo/infraestructura.ts", () => ({
    getArticulos: vi.fn(async () => ({ datos: [], total: 940 })),
}));
vi.mock("#/almacen/zona/infraestructura.ts", () => ({
    getZonasLista: vi.fn(async () => ({
        total: 3,
        datos: [
            { id: "1", codigo: "APQ", clasesAdmitidas: ["7"] },
            { id: "2", codigo: "NPQ", clasesAdmitidas: ["8"] },
            { id: "3", codigo: "PIC", clasesAdmitidas: ["7", "8"] },
        ],
    })),
}));

import { UsosClaseAlmacenamiento } from "../detalle/usos/UsosClaseAlmacenamiento.tsx";

describe("usos de una clase de almacenamiento", () => {
    it("cuenta sus artículos y enlaza las zonas que la admiten", async () => {
        render(<MemoryRouter><UsosClaseAlmacenamiento claseId="7" /></MemoryRouter>);
        expect(await screen.findByText("940 artículos con esta clase")).toBeTruthy();
        expect(screen.getByRole("link", { name: "Ver artículos" }).getAttribute("href"))
            .toBe("/almacen/articulo?clase_almacenamiento_id==__7");
        const zonas = await screen.findAllByRole("link", { name: /Abrir zona/ });
        expect(zonas.map((z) => z.getAttribute("href"))).toEqual(["/almacen/zonas?id=1", "/almacen/zonas?id=3"]);
    });
});
