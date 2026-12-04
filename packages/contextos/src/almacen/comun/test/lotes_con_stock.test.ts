import { lotesConStock } from "../componentes/lotes_con_stock.ts";

const d = (idCaja: string | null, idLote: string | null, cantidad: number, caducidad: string | null = null) =>
    ({ idCaja, caja: idCaja, idLote, cantidad, caducidad });

describe("[stock-ubicacion-lotes] lotes con stock de un artículo en una ubicación", () => {
    test("suma cada lote entre cajas, sin los que suman cero, por caducidad", () => {
        expect(lotesConStock([
            d("1", "L2", 20, "2027-05-30"),
            d("2", "L1", 15, "2027-02-28"),
            d("3", "L2", 20, "2027-05-30"),
            d(null, "L3", 0, "2027-01-01"),
            d("4", null, 7),
        ])).toEqual([
            { lote: "L1", caducidad: "2027-02-28", cantidad: 15 },
            { lote: "L2", caducidad: "2027-05-30", cantidad: 40 },
        ]);
    });

    test("sin caducidad, al final", () => {
        expect(lotesConStock([d("1", "SIN", 5), d("2", "CON", 5, "2027-01-01")]).map((l) => l.lote))
            .toEqual(["CON", "SIN"]);
    });
});
