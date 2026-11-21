import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("@olula/lib/dominio.ts", async (orig) => ({ ...(await orig<object>()), plugin: () => "activo" }));
vi.mock("#/almacen/stock/infraestructura.ts", () => ({
    getStocks: vi.fn(async () => ({
        total: 1,
        datos: [{ id: "S1", articulo: "Tornillo", almacen: "Algeciras", articuloId: "A1", almacenId: "ALG",
            cantidadFisica: 12, cantidadDisponible: 10, cantidadReservada: 2, cantidadPendiente: 0 }],
    })),
}));
vi.mock("#/almacen/ubicacion/infraestructura.ts", () => ({
    getStocksUbicacionDeArticulo: vi.fn(async () => [
        { id: "U2", stockId: "S1", ubicacionId: "41", ubicacion: "APQ-A-02-0-1", almacenId: "ALG", articulo: "Tornillo", articuloId: "A1", cantidadFisica: 7 },
        { id: "U0", stockId: "S1", ubicacionId: "40", ubicacion: "APQ-A-01-0-1", almacenId: "ALG", articulo: "Tornillo", articuloId: "A1", cantidadFisica: 0 },
        { id: "U1", stockId: "S1", ubicacionId: "17", ubicacion: "PIC-A-01-0-1", almacenId: "ALG", articulo: "Tornillo", articuloId: "A1", cantidadFisica: 5 },
    ]),
}));
vi.mock("#/almacen/almacen/infraestructura.ts", () => ({ obtenerAlmacenes: vi.fn(async () => [{ id: "ALG", nombre: "Algeciras" }]) }));

import { TabStockArticulo } from "../detalle/stock/TabStockArticulo.tsx";

describe("pestaña de stock del artículo", () => {
    it("por almacén y por ubicación, con enlaces y sin las ubicaciones a cero", async () => {
        render(<MemoryRouter><TabStockArticulo articuloId="A1" /></MemoryRouter>);
        expect((await screen.findByRole("link", { name: /Abrir almacén Algeciras/ })).getAttribute("href"))
            .toBe("/almacen/stock?id=S1");
        const ubicaciones = await screen.findAllByRole("link", { name: /Abrir ubicación/ });
        expect(ubicaciones.map((a) => a.getAttribute("href"))).toEqual([
            "/almacen/ubicaciones?id=41", "/almacen/ubicaciones?id=17",
        ]);
    });
});
