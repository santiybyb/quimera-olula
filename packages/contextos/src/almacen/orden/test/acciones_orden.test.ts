import { LineaOrdenAlmacen, OrdenAlmacen } from "../diseño.ts";
import { lineaOrdenVacia, ordenVacia } from "../dominio.ts";
import { accionesDeOrden, EntornoAccionesOrden } from "../vistas/detalle/acciones_orden.ts";

const entorno: EntornoAccionesOrden = {
    sga: true, agencias: false, impresora: false, modoVoz: false,
    emitir: vi.fn(), imprimirEtiquetas: vi.fn(), crearCajas: vi.fn(), cambiarVoz: vi.fn(), irAlMapa: vi.fn(),
};

const linea = (parcial: Partial<LineaOrdenAlmacen> = {}): LineaOrdenAlmacen =>
    ({ ...lineaOrdenVacia(), id: "1", sku: "90069", cantidadPrevista: 120, ...parcial });

const orden = (parcial: Partial<OrdenAlmacen>): OrdenAlmacen =>
    ({ ...ordenVacia(), id: "O1", lineas: [linea()], ...parcial });

const ids = (o: OrdenAlmacen, e: Partial<EntornoAccionesOrden> = {}) =>
    accionesDeOrden(o, { ...entorno, ...e }).map((a) => a.id);

describe("[acciones-orden] lo que se ve según el estado", () => {
    test("entrada pendiente que espera sus palés: crear cajas primero; ni colocar ni etiquetas", () => {
        const o = orden({ tipo: "ENTRADA", estado: "PENDIENTE", lineas: [linea({ pasosDrop: "CAJAS", idCajaDestino: null })] });
        expect(ids(o)).toEqual(["crear_cajas", "recorrido", "ver_mapa", "voz", "terminar", "borrar"]);
    });

    test("entrada terminada con palés: colocar e imprimir etiquetas; sin terminar ni recorrido", () => {
        const o = orden({ tipo: "ENTRADA", estado: "TERMINADA", tieneCajas: true });
        expect(ids(o)).toEqual(["colocar", "imprimir_etiquetas", "ver_mapa", "borrar"]);
    });

    test("salida preparada: albaranar delante; no se termina", () => {
        const o = orden({ tipo: "SALIDA", estado: "PREPARADA", lineas: [linea({ cantidadReal: 120, cantidadPick: 120 })] });
        const a = ids(o);
        expect(a[0]).toBe("albaranar");
        expect(a).not.toContain("terminar");
    });

    test("salida albaranada: no se puede borrar", () => {
        const o = orden({
            tipo: "SALIDA", estado: "TERMINADA",
            albaranes: [{ id: "1", codigo: "A1" }],
        });
        expect(ids(o)).not.toContain("borrar");
    });

    test("etiquetas a impresora solo con el plugin y con cajas; sin SGA ni mapa ni voz", () => {
        const o = orden({ tipo: "TRASPASO", estado: "PENDIENTE", tieneCajas: true });
        expect(ids(o, { impresora: true })).toContain("etiquetas_impresora");
        expect(ids(o, { impresora: false })).not.toContain("etiquetas_impresora");
        expect(ids(o, { sga: false })).not.toContain("ver_mapa");
    });
});
