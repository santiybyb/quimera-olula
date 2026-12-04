import { LineaOrdenAlmacen, OrdenAlmacen } from "../diseño.ts";
import { lineaOrdenVacia, ordenVacia } from "../dominio.ts";
import { debeSugerir, textoSugerencia } from "../vistas/detalle/leer_pasos/sugerencias.ts";

const linea = (parcial: Partial<LineaOrdenAlmacen> = {}): LineaOrdenAlmacen =>
    ({ ...lineaOrdenVacia(), id: "1", sku: "90069", idUbicacionDestino: null, idCajaDestino: null, ...parcial });

const orden = (esColocacion: boolean): OrdenAlmacen =>
    ({ ...ordenVacia(), id: "T1", tipo: "TRASPASO", esColocacion });

describe("[colocacion-sugerencias] dónde dejar el palé", () => {
    test("en la colocación, al esperar el destino de una línea sin destino", () => {
        expect(debeSugerir(orden(true), "DROP", linea(), "destino")).toBe(true);
    });

    test("no en otros traspasos, ni en el pick, ni con otra dimensión pendiente, ni con destino previsto", () => {
        expect(debeSugerir(orden(false), "DROP", linea(), "destino")).toBe(false);
        expect(debeSugerir(orden(true), "PICK", linea(), "destino")).toBe(false);
        expect(debeSugerir(orden(true), "DROP", linea(), "que")).toBe(false);
        expect(debeSugerir(orden(true), "DROP", linea({ idUbicacionDestino: "7" }), "destino")).toBe(false);
        expect(debeSugerir(orden(true), "DROP", null, "destino")).toBe(false);
    });

    test("la primera destacada y las demás como alternativa", () => {
        expect(textoSugerencia(["APQ-A-01-1-1", "APQ-A-02-1-1", "APQ-A-03-1-1"]))
            .toBe("Lleva el palé a APQ-A-01-1-1 (o APQ-A-02-1-1, APQ-A-03-1-1)");
        expect(textoSugerencia(["APQ-A-01-1-1"])).toBe("Lleva el palé a APQ-A-01-1-1");
        expect(textoSugerencia([])).toBe("");
    });
});
