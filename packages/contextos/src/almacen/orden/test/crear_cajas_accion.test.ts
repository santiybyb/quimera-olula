import { LineaOrdenAlmacen, OrdenAlmacen } from "../diseño.ts";
import { lineaOrdenVacia, ordenVacia } from "../dominio.ts";
import { calcularAccionPrincipal } from "../vistas/detalle/accion_principal.ts";

const linea = (parcial: Partial<LineaOrdenAlmacen>): LineaOrdenAlmacen => ({
    ...lineaOrdenVacia(),
    id: "1",
    sku: "90069",
    articulo: "Artículo",
    cantidadPrevista: 120,
    cantidadReal: 0,
    pasosDrop: "CAJAS",
    ...parcial,
});

const entrada = (lineas: LineaOrdenAlmacen[]): OrdenAlmacen => ({
    ...ordenVacia(), id: "E00001", tipo: "ENTRADA", estado: "PENDIENTE", lineas,
});

const handlers = () => ({
    emitirPickSolicitado: vi.fn(),
    emitirDropSolicitado: vi.fn(),
    emitirColocacionSolicitada: vi.fn(),
    emitirAlbaranadoSolicitado: vi.fn(),
    crearCajas: vi.fn(),
});

describe("[accion-crear-cajas] la recepción pide crear los palés antes de leer", () => {
    test("si una línea espera una caja que no existe, la acción es crear las cajas", () => {
        const h = handlers();
        const accion = calcularAccionPrincipal(entrada([linea({ idCajaDestino: null })]), h);

        expect(accion?.label).toBe("Crear cajas");
        accion?.onClick();
        expect(h.crearCajas).toHaveBeenCalled();
    });

    test("con las cajas creadas, se lee", () => {
        const accion = calcularAccionPrincipal(entrada([linea({ idCajaDestino: "7" })]), handlers());

        expect(accion?.label).toBe("Leer drop");
    });
});
