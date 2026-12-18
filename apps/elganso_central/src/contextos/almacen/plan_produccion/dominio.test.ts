import { Criteria } from "@olula/lib/diseño.ts";
import { ArticuloTallas, CabeceraPlanProduccion, DestinoLineas, LineaPlanProduccion } from "./diseño.ts";
import {
    anadirLinea, cambiarCantidad, columnasTalla, ERROR_SIN_CABECERA, filasValidas, fusionarPegado,
    parsearCantidad, parsearPegado, quitarLineas, rejillaModificada, resolverPegado, totalColumna, totalGeneral,
    totalLinea, ALMACEN_DEFECTO, conservarDestinoSinLineas, destinoCopia, destinoPlanNuevo, lineasDeReferencias,
    resumenPedido, cabeceraPlanVacia, cabeceraAlCargar, planesAExportar, repartirCantidad, destinoLineaNueva, referenciasSinPedido, parsearFechaEntrega, unMesDespues, filtrarAlmacenes, filtrarProveedores, textoExportar, ordenSoloPorColumnasDelServidor, porcentajeResumen, ambitoResumen,
    proveedoresPorDefecto, aplicarProveedorPegado, validarProveedoresExportacion, abreviarProveedores,
    listaProveedores, ORDEN_PLANES,
} from "./dominio.ts";

const tallasLetra = ["S", "M", "L", "XL", "XXL"].map((t, i) => ({
    talla: t, descripcion: t, grupo: "LETRA", orden: i + 1, barcode: "", color: "",
}));
const tallasNumero = ["37", "38", "39", "40", "41", "42", "43", "44", "45"].map((t, i) => ({
    talla: t, descripcion: t, grupo: "NUM", orden: i + 1, barcode: "", color: "",
}));

const camisa: ArticuloTallas = {
    referencia: "1050S270001", descripcion: "Camisa Algodón Lino Blanco", tallas: tallasLetra,
};
const vestir: ArticuloTallas = {
    referencia: "1050S270113", descripcion: "Camisa Vestir Celeste", tallas: tallasNumero,
};

const destino: DestinoLineas = {
    proveedorId: "P1", nombreProveedor: "Prov", almacenId: "A1", nombreAlmacen: "Alm", fechaEntrega: "2027-01-10",
};

const EXCEL = [
    "Referencia\tDescripción del artículo\tS\tM\tL\tXL\tXXL\t37\t38\t39\t40\t41\t42\t43\t44\t45\tTotal general",
    "1050s270001\tCamisa Algodón Lino Cuello Italiano Blanco\t125\t300\t360\t160\t55\t\t\t\t\t\t\t\t\t\t1000",
    "1050s270113\tCamisa Vestir Cuello Italiano Royal Oxford Celeste\t\t\t\t\t\t10\t30\t130\t200\t160\t180\t80\t80\t30\t900",
    "TOTAL S27GA1050T01\t\t745\t1765",
].join("\r\n");

describe("parsearCantidad", () => {
    test("vacío, enteros y separador de miles", () => {
        expect(parsearCantidad("")).toEqual({ valor: null });
        expect(parsearCantidad(" 12 ")).toEqual({ valor: 12 });
        expect(parsearCantidad("1.000")).toEqual({ valor: 1000 });
        expect(parsearCantidad("1,000")).toEqual({ valor: 1000 });
        expect(parsearCantidad("1.234.567")).toEqual({ valor: 1234567 });
    });

    test("errores: texto, negativo, decimal", () => {
        expect(parsearCantidad("abc").error).toBeDefined();
        expect(parsearCantidad("-5").error).toBeDefined();
        expect(parsearCantidad("2,5").error).toBeDefined();
        expect(parsearCantidad("2.50").error).toBeDefined();
    });
});

describe("parsearPegado", () => {
    test("ejemplo real: cabecera, tallas, totales ignorados", () => {
        const r = parsearPegado(EXCEL);
        expect(r.error).toBeUndefined();
        expect(r.etiquetasTalla).toEqual(["S", "M", "L", "XL", "XXL", "37", "38", "39", "40", "41", "42", "43", "44", "45"]);
        expect(r.filas).toHaveLength(2);
        expect(r.filas[0].referencia).toBe("1050s270001");
        expect(r.filas[0].descripcion).toBe("Camisa Algodón Lino Cuello Italiano Blanco");
        expect(r.filas[0].cantidades).toEqual({ S: 125, M: 300, L: 360, XL: 160, XXL: 55 });
        expect(r.filas[1].cantidades["37"]).toBe(10);
        expect(r.filas[1].cantidades["45"]).toBe(30);
        expect(r.filas[1].errores).toEqual([]);
    });

    test("admite \\n, filas vacías y descripción opcional", () => {
        const r = parsearPegado("\nREFERENCIA\tS\tM\n\nA1\t1\t2\n");
        expect(r.etiquetasTalla).toEqual(["S", "M"]);
        expect(r.filas).toEqual([
            { fila: 4, referencia: "A1", descripcion: "", cantidades: { S: 1, M: 2 }, fechaEntrega: null, errores: [] },
        ]);
    });

    test("reconoce Referencia sin acentos/mayúsculas e ignora columnas vacías", () => {
        const r = parsearPegado("referencia\t\tS\tTotal\nA1\tx\t3\t3");
        expect(r.etiquetasTalla).toEqual(["S"]);
        expect(r.filas[0].cantidades).toEqual({ S: 3 });
    });

    test("sin columna Referencia: error global", () => {
        expect(parsearPegado("Código\tS\nA1\t1").error).toBe(ERROR_SIN_CABECERA);
        expect(parsearPegado("").error).toBe(ERROR_SIN_CABECERA);
    });

    test("errores de celda en la fila", () => {
        const r = parsearPegado("Referencia\tS\tM\tL\nA1\tabc\t-1\t2,5");
        expect(r.filas[0].errores).toHaveLength(3);
        expect(r.filas[0].cantidades).toEqual({});
    });
});

describe("resolverPegado", () => {
    const filas = parsearPegado(EXCEL).filas;

    test("camisas de letra y de vestir en el mismo pegado", () => {
        const r = resolverPegado(filas, [camisa, vestir]);
        expect(r.every((f) => !f.error)).toBe(true);
        expect(r[0].referencia).toBe("1050S270001"); // canónica
        expect(r[0].cantidades).toEqual({ S: 125, M: 300, L: 360, XL: 160, XXL: 55 });
        expect(r[1].cantidades["41"]).toBe(160);
    });

    test("referencia inexistente", () => {
        const r = resolverPegado(filas, [camisa]);
        expect(r[0].error).toBeUndefined();
        expect(r[1].error).toMatch(/no existe/);
    });

    test("talla con cantidad que la referencia no tiene", () => {
        const r = resolverPegado(parsearPegado("Referencia\tS\t37\nCAMISA\t1\t5\n1050s270001\t1\t0").filas, [camisa]);
        expect(r[0].error).toMatch(/no existe/);
        // 37 con cantidad 0 no es error
        expect(r[1].error).toBeUndefined();
        const r2 = resolverPegado(parsearPegado("Referencia\tS\t37\n1050s270001\t1\t5").filas, [camisa]);
        expect(r2[0].error).toMatch(/talla 37/);
    });

    test("casa por descripción si no casa por código, sin distinguir mayúsculas", () => {
        const art: ArticuloTallas = {
            referencia: "X1", descripcion: "X",
            tallas: [{ talla: "001", descripcion: "Pequeña", grupo: "G", orden: 1, barcode: "", color: "" },
                     { talla: "m", descripcion: "Mediana", grupo: "G", orden: 2, barcode: "", color: "" }],
        };
        const r = resolverPegado(parsearPegado("Referencia\tpequeña\tM\nx1\t3\t4").filas, [art]);
        expect(r[0].error).toBeUndefined();
        expect(r[0].cantidades).toEqual({ "001": 3, m: 4 });
    });

    test("referencias repetidas: error en las repetidas", () => {
        const r = resolverPegado(parsearPegado("Referencia\tS\nA\t1\na\t2").filas, [{ ...camisa, referencia: "A" }]);
        expect(r[0].error).toBeUndefined();
        expect(r[1].error).toMatch(/repetida/);
        expect(filasValidas(r)).toHaveLength(1);
    });
});

describe("fusionarPegado", () => {
    const existente: LineaPlanProduccion = {
        id: "7", referencia: "1050S270001", descripcion: "Existente",
        proveedorId: "P0", nombreProveedor: "Otro", almacenId: "A0", nombreAlmacen: null, fechaEntrega: null,
        pedidoId: "15", codigoPedido: "2026A000015",
        tallas: tallasLetra.map((t) => ({ ...t, cantidad: 9 })),
    };

    test("sobrescribe existentes (tallas ausentes a 0), añade nuevas y mantiene el resto", () => {
        const otra: LineaPlanProduccion = { ...existente, id: "8", referencia: "OTRA" };
        const filas = resolverPegado(
            parsearPegado("Referencia\tDescripción\tS\tM\n1050s270001\tx\t5\t6\n1050s270113\tVestir Excel\t\t").filas
                .map((f) => f), [camisa, vestir]);
        // la segunda fila usa tallas 37+ sin cantidades -> válida con todo a 0
        const r = fusionarPegado([existente, otra], filas, destino);
        expect(r).toHaveLength(3);
        expect(r[0].id).toBe("7");
        expect(r[0].descripcion).toBe("Existente");
        expect(r[0].proveedorId).toBe("P0");
        expect(r[0].codigoPedido).toBe("2026A000015");
        expect(r[0].tallas.map((t) => t.cantidad)).toEqual([5, 6, 0, 0, 0]);
        expect(r[1]).toBe(otra);
        expect(r[2].id).toBeUndefined();
        expect(r[2].referencia).toBe("1050S270113");
        expect(r[2].descripcion).toBe("Vestir Excel");
        expect(r[2].proveedorId).toBe("P1");
        expect(r[2].fechaEntrega).toBe("2027-01-10");
        expect(r[2].pedidoId).toBeNull();
    });

    test("las filas erróneas no se importan", () => {
        const filas = resolverPegado(parsearPegado("Referencia\tS\nNOEXISTE\t1").filas, [camisa]);
        expect(fusionarPegado([existente], filas, destino)).toEqual([existente]);
    });
});

describe("columnas y totales", () => {
    const filas = resolverPegado(parsearPegado(EXCEL).filas, [camisa, vestir]);
    const rejilla = fusionarPegado([], filas, destino);

    test("columnas: S..XXL y luego 37..45", () => {
        expect(columnasTalla(rejilla).map((c) => c.talla)).toEqual(
            ["S", "M", "L", "XL", "XXL", "37", "38", "39", "40", "41", "42", "43", "44", "45"]
        );
    });

    test("grupos por primera aparición aunque el orden de tallas lo contradiga", () => {
        const invertida = [rejilla[1], rejilla[0]];
        expect(columnasTalla(invertida).map((c) => c.talla).slice(0, 2)).toEqual(["37", "38"]);
    });

    test("orden: nulls al final y luego por código", () => {
        const t = (talla: string, orden: number | null) =>
            ({ talla, descripcion: talla, grupo: "G", orden, barcode: "", color: "", cantidad: 0 });
        const l: LineaPlanProduccion = { ...rejilla[0], tallas: [t("Z", null), t("B", null), t("A", 2), t("C", 1)] };
        expect(columnasTalla([l]).map((c) => c.talla)).toEqual(["C", "A", "B", "Z"]);
    });

    test("totales", () => {
        expect(totalLinea(rejilla[0])).toBe(1000);
        expect(totalLinea(rejilla[1])).toBe(900);
        expect(totalColumna(rejilla, "S")).toBe(125);
        expect(totalColumna(rejilla, "45")).toBe(30);
        expect(totalGeneral(rejilla)).toBe(1900);
    });

    test("cambiarCantidad e indicador de modificada", () => {
        const cambiada = cambiarCantidad(rejilla, 0, "S", 1);
        expect(totalColumna(cambiada, "S")).toBe(1);
        expect(rejillaModificada(rejilla, rejilla)).toBe(false);
        expect(rejillaModificada(rejilla, cambiada)).toBe(true);
    });

    test("anadirLinea rechaza referencias repetidas", () => {
        expect(() => anadirLinea(rejilla, camisa, destino)).toThrow(/ya está/);
        expect(anadirLinea([], camisa, destino)).toHaveLength(1);
    });

    test("quitarLineas quita las referencias seleccionadas", () => {
        expect(quitarLineas(rejilla, [vestir.referencia]).map((l) => l.referencia)).toEqual([camisa.referencia]);
        expect(quitarLineas(rejilla, [camisa.referencia.toLowerCase(), vestir.referencia])).toHaveLength(0);
        expect(quitarLineas(rejilla, [])).toHaveLength(2);
    });
});

describe("pegado de la hoja exportada", () => {
    const EXPORTADA = [
        "Supplier\tC. Supplier\tCódigo Plan\tOrder\tC. Pedido\tDelivery Date\tReferencia\tDescripción del artículo\tS\tM\t37\tTotal general",
        "Galaxy\t502171\tS27GA1050T01\tS27 T01\t20260A000384\t10-26-26\t1050s270001\tCamisa\t125\t300\t\t425",
        "\t\tTOTAL S27GA1050T01\t\t\t\t\t\t125\t300\t\t425",
    ].join("\n");

    test("no importa proveedor, plan ni pedido; sí las tallas y la Delivery Date", () => {
        const r = parsearPegado(EXPORTADA);
        expect(r.error).toBeUndefined();
        expect(r.etiquetasTalla).toEqual(["S", "M", "37"]);
        expect(r.filas).toHaveLength(1);
        expect(r.filas[0]).toMatchObject({
            referencia: "1050s270001", cantidades: { S: 125, M: 300 }, fechaEntrega: "2026-10-26", errores: [],
        });
    });

    test("la Delivery Date se pone en las líneas nuevas y en las que ya estaban", () => {
        const yaEstaba = anadirLinea([], vestir, destino);
        const filas = resolverPegado(parsearPegado(
            "Delivery Date\tReferencia\tS\t37\n10-26-26\t1050s270001\t5\t\n11-02-26\t1050s270113\t\t3"
        ).filas, [camisa, vestir]);
        const r = fusionarPegado(yaEstaba, filas, destino);
        expect(r.find((l) => l.referencia === camisa.referencia)?.fechaEntrega).toBe("2026-10-26");
        expect(r.find((l) => l.referencia === vestir.referencia)?.fechaEntrega).toBe("2026-11-02");
    });

    test("una fila sin Delivery Date toma la última fecha encontrada en las anteriores", () => {
        const r = parsearPegado(
            "Delivery Date\tReferencia\tS\n10-26-26\tA1\t1\n\tA2\t2\n11-02-26\tA3\t3\n\tA4\t4\n\tA5\t5"
        );
        expect(r.filas.map((f) => f.fechaEntrega)).toEqual([
            "2026-10-26", "2026-10-26", "2026-11-02", "2026-11-02", "2026-11-02",
        ]);
        const filas = resolverPegado(parsearPegado(
            "Delivery Date\tReferencia\tS\t37\n10-26-26\t1050s270001\t5\t\n\t1050s270113\t\t3"
        ).filas, [camisa, vestir]);
        expect(fusionarPegado([], filas, destino).map((l) => l.fechaEntrega)).toEqual(["2026-10-26", "2026-10-26"]);
    });

    test("una Delivery Date no válida no se arrastra ni toma la anterior", () => {
        const r = parsearPegado("Delivery Date\tReferencia\tS\n10-26-26\tA1\t1\nmañana\tA2\t2\n\tA3\t3");
        expect(r.filas.map((f) => f.fechaEntrega)).toEqual(["2026-10-26", null, "2026-10-26"]);
    });

    test("sin Delivery Date en la fila ni en las anteriores, la línea nueva toma la de la cabecera", () => {
        const filas = resolverPegado(parsearPegado("Delivery Date\tReferencia\tS\n\t1050s270001\t5").filas, [camisa]);
        expect(fusionarPegado([], filas, destino)[0].fechaEntrega).toBe("2027-01-10");
    });

    test("una Delivery Date no válida marca la fila con error", () => {
        const r = parsearPegado("Delivery Date\tReferencia\tS\nmañana\tA1\t5");
        expect(r.filas[0].errores[0]).toContain("Delivery Date");
    });
});

describe("parsearFechaEntrega", () => {
    test("admite los formatos de Excel", () => {
        expect(parsearFechaEntrega("10-26-26").valor).toBe("2026-10-26");
        expect(parsearFechaEntrega("26/10/2026").valor).toBe("2026-10-26");
        expect(parsearFechaEntrega("2026-10-26").valor).toBe("2026-10-26");
        expect(parsearFechaEntrega("10/26/2026").valor).toBe("2026-10-26");
        expect(parsearFechaEntrega("46321").valor).toBe("2026-10-26");
        expect(parsearFechaEntrega("").valor).toBeNull();
        expect(parsearFechaEntrega("31-31-26").error).toBeDefined();
    });
});

describe("pedido de proveedor desde la rejilla", () => {
    const linea = (referencia: string, cambios: Partial<LineaPlanProduccion> = {}): LineaPlanProduccion => ({
        id: referencia, referencia, descripcion: referencia,
        proveedorId: "P1", nombreProveedor: "Galaxy", almacenId: "AWEB", nombreAlmacen: "Web", fechaEntrega: null,
        pedidoId: null, codigoPedido: null,
        tallas: tallasLetra.map((t, i) => ({ ...t, cantidad: i === 0 ? 10 : 0 })),
        ...cambios,
    });

    test("resume las líneas de un proveedor y almacén", () => {
        const r = resumenPedido([linea("A"), linea("B")]);
        expect(r).toMatchObject({ proveedor: "Galaxy", almacen: "Web", unidades: 20 });
    });

    test("rechaza selecciones que no se pueden pedir", () => {
        expect(() => resumenPedido([])).toThrow(/Selecciona/);
        expect(() => resumenPedido([linea("A", { id: undefined })])).toThrow(/Guarda la rejilla/);
        expect(() => resumenPedido([linea("A")], true)).toThrow(/Guarda la rejilla/);
        expect(() => resumenPedido([linea("A", { proveedorId: null })])).toThrow(/proveedor: A/);
        expect(() => resumenPedido([linea("A"), linea("B", { proveedorId: "P2" })])).toThrow(/varios proveedores/);
        expect(() => resumenPedido([linea("A"), linea("B", { almacenId: "A2" })])).toThrow(/varios almacenes/);
        expect(() => resumenPedido([linea("A", { pedidoId: "1" })])).toThrow(/Ya están en un pedido: A/);
        expect(() => resumenPedido([linea("A", { tallas: [] })])).toThrow(/cantidades/);
    });

    test("lineasDeReferencias respeta el orden de la rejilla", () => {
        const rejilla = [linea("A"), linea("B"), linea("C")];
        expect(lineasDeReferencias(rejilla, ["c", "A"]).map((l) => l.referencia)).toEqual(["A", "C"]);
    });
});

describe("destino de planes nuevos y copiados", () => {
    const original: CabeceraPlanProduccion = {
        ...cabeceraPlanVacia, id: "P1", proveedorId: "502171", nombreProveedor: "Galaxy",
        almacenId: "ALM2", nombreAlmacen: "Almacén 2", fechaEntrega: "2027-01-10",
    };

    test("un plan nuevo va al almacén por defecto, AWEB", () => {
        expect(destinoPlanNuevo(null, "Web")).toMatchObject({ almacenId: ALMACEN_DEFECTO, nombreAlmacen: "Web", proveedorId: null });
        expect(destinoPlanNuevo("ALM2", "Almacén 2")).toMatchObject({ almacenId: "ALM2", nombreAlmacen: "Almacén 2" });
        expect(destinoPlanNuevo(null, null, { id: "502171", nombre: "Galaxy" }))
            .toMatchObject({ proveedorId: "502171", nombreProveedor: "Galaxy", almacenId: "AWEB" });
        expect(ALMACEN_DEFECTO).toBe("AWEB");
    });

    test("la copia hereda proveedor y almacén, no la fecha de entrega", () => {
        expect(destinoCopia(original, "Web")).toEqual({
            proveedorId: "502171", nombreProveedor: "Galaxy", almacenId: "ALM2", nombreAlmacen: "Almacén 2", fechaEntrega: null,
        });
        expect(destinoCopia({ ...original, almacenId: null, nombreAlmacen: null }, "Web"))
            .toMatchObject({ almacenId: "AWEB", nombreAlmacen: "Web" });
    });

    test("sin líneas se conserva el destino de la cabecera al releerla", () => {
        const leida = { ...original, proveedorId: null, nombreProveedor: null, almacenId: null, nombreAlmacen: null, fechaEntrega: null };
        expect(conservarDestinoSinLineas(leida, [], original).almacenId).toBe("ALM2");
        expect(conservarDestinoSinLineas(leida, [destino as unknown as LineaPlanProduccion], original)).toBe(leida);
    });

    test("al cargar un plan sin líneas toma el destino con que nació o AWEB", () => {
        const leida = { ...original, proveedorId: null, nombreProveedor: null, almacenId: null, nombreAlmacen: null, fechaEntrega: null };
        expect(cabeceraAlCargar(leida, []).almacenId).toBe("AWEB");
        expect(cabeceraAlCargar(leida, [], destinoCopia(original, null))).toMatchObject({ proveedorId: "502171", almacenId: "ALM2" });
        expect(cabeceraAlCargar(leida, [destino as unknown as LineaPlanProduccion])).toBe(leida);
    });
});

describe("planesAExportar", () => {
    test("exporta los marcados o, sin marcados, el activo", () => {
        expect(planesAExportar(["A", "B"], "C")).toEqual(["A", "B"]);
        expect(planesAExportar([], "C")).toEqual(["C"]);
        expect(planesAExportar([], undefined)).toEqual([]);
    });
});

describe("validarProveedoresExportacion", () => {
    test("deja exportar varios planes del mismo proveedor", () => {
        expect(() => validarProveedoresExportacion(["A", "B"], 1)).not.toThrow();
        expect(() => validarProveedoresExportacion(["A", "B"], 0)).not.toThrow();
    });

    test("no deja exportar varios planes de distintos proveedores", () => {
        expect(() => validarProveedoresExportacion(["A", "B"], 2))
            .toThrow("No se pueden exportar planes de distintos proveedores");
    });

    test("un solo plan se exporta aunque sus líneas sean de varios proveedores", () => {
        expect(() => validarProveedoresExportacion(["A"], 3)).not.toThrow();
    });
});

describe("repartirCantidad", () => {
    test("sin escandallo reparte a partes iguales en enteros que suman el total", () => {
        expect(repartirCantidad(camisa, 100)).toEqual({ S: 20, M: 20, L: 20, XL: 20, XXL: 20 });
        const reparto = repartirCantidad({ ...camisa, tallas: camisa.tallas.slice(0, 3) }, 100);
        expect(reparto).toEqual({ S: 34, M: 33, L: 33 });
    });

    test("con escandallo propio reparte según sus porcentajes", () => {
        const tres = { ...camisa, tallas: camisa.tallas.slice(0, 3), escandallo: { S: 25, M: 50, L: 25 } };
        expect(repartirCantidad(tres, 100)).toEqual({ S: 25, M: 50, L: 25 });
        expect(repartirCantidad(tres, 7)).toEqual({ S: 2, M: 3, L: 2 });
    });

    test("un escandallo que no suma 100 se ignora", () => {
        const tres = { ...camisa, tallas: camisa.tallas.slice(0, 3), escandallo: { S: 10, M: 10, L: 10 } };
        expect(repartirCantidad(tres, 30)).toEqual({ S: 10, M: 10, L: 10 });
    });

    test("cantidad cero o negativa no reparte nada", () => {
        expect(repartirCantidad(camisa, 0)).toEqual({});
    });
});

describe("destinoLineaNueva", () => {
    test("la línea nueva toma la fecha de entrega de la cabecera o, si no tiene, la solicitada", () => {
        const c = { ...cabeceraPlanVacia, fechaSolicitada: "2027-02-01", fechaEntrega: "2027-03-01", almacenId: "AWEB" };
        expect(destinoLineaNueva(c)).toMatchObject({ fechaEntrega: "2027-03-01", almacenId: "AWEB" });
        expect(destinoLineaNueva({ ...c, fechaEntrega: null }).fechaEntrega).toBe("2027-02-01");
    });
});

describe("referenciasSinPedido", () => {
    test("solo las líneas sin pedido de proveedor", () => {
        const sin = anadirLinea([], camisa, destino);
        const con = { ...anadirLinea([], vestir, destino)[0], pedidoId: "7", codigoPedido: "P7" };
        expect(referenciasSinPedido([...sin, con])).toEqual([camisa.referencia]);
    });
});

describe("unMesDespues", () => {
    test("suma un mes; si el día no existe, el último del mes", () => {
        expect(unMesDespues("2026-12-03")).toBe("2027-01-03");
        expect(unMesDespues("2027-01-31")).toBe("2027-02-28");
        expect(unMesDespues("2028-01-30")).toBe("2028-02-29");
        expect(unMesDespues("2026-03-31")).toBe("2026-04-30");
    });
});

describe("filtrarAlmacenes", () => {
    const almacenes = [
        { id: "AWEB", nombre: "WEB", codigoIdl: "ECO", nombreIdl: "E-Commerce" },
        { id: "IMEX", nombre: "IDL MEXICO", codigoIdl: "MEX", nombreIdl: "México" },
        { id: "AALT", nombre: "ALBACETE TESIFONTE", codigoIdl: null, nombreIdl: null },
    ];

    test("busca por código, nombre o IDL, sin acentos ni mayúsculas, y mantiene el orden", () => {
        expect(filtrarAlmacenes(almacenes, "").map((a) => a.id)).toEqual(["AWEB", "IMEX", "AALT"]);
        expect(filtrarAlmacenes(almacenes, "aweb").map((a) => a.id)).toEqual(["AWEB"]);
        expect(filtrarAlmacenes(almacenes, "commerce").map((a) => a.id)).toEqual(["AWEB"]);
        expect(filtrarAlmacenes(almacenes, "mexico").map((a) => a.id)).toEqual(["IMEX"]);
        expect(filtrarAlmacenes(almacenes, "alba tesi").map((a) => a.id)).toEqual(["AALT"]);
        expect(filtrarAlmacenes(almacenes, "zzz")).toEqual([]);
    });
});

describe("filtrarProveedores", () => {
    test("busca por código o nombre y mantiene el orden", () => {
        const proveedores = [
            { id: "500979", nombre: "CBI - Industria de Vestuário", ultimoPlan: "2026-11-12", planes: 411 },
            { id: "502181", nombre: "RND Fashion Ltd.", ultimoPlan: "2026-11-11", planes: 338 },
        ];
        expect(filtrarProveedores(proveedores, "").map((p) => p.id)).toEqual(["500979", "502181"]);
        expect(filtrarProveedores(proveedores, "vestuario").map((p) => p.id)).toEqual(["500979"]);
        expect(filtrarProveedores(proveedores, "5021").map((p) => p.id)).toEqual(["502181"]);
    });
});

describe("textoExportar", () => {
    test("avisa cuando se pasa del máximo de 20 planes", () => {
        expect(textoExportar(0)).toBe("Exportar Excel");
        expect(textoExportar(3)).toBe("Exportar Excel (3)");
        expect(textoExportar(21)).toBe("Exportar Excel (21: máximo 20)");
    });

    test("el botón de PDF dice lo mismo con PDF", () => {
        expect(textoExportar(0, "pdf")).toBe("Exportar PDF");
        expect(textoExportar(2, "pdf")).toBe("Exportar PDF (2)");
        expect(textoExportar(21, "pdf")).toBe("Exportar PDF (21: máximo 20)");
    });
});

describe("ordenSoloPorColumnasDelServidor", () => {
    const anterior = { filtro: [], orden: ["fecha", "DESC"], paginacion: { pagina: 1, limite: 50 } } as unknown as Criteria;
    test("no deja ordenar por la columna de pedidos", () => {
        const porPedidos = { ...anterior, orden: ["pedidos", "ASC"] } as unknown as Criteria;
        expect(ordenSoloPorColumnasDelServidor(porPedidos, anterior).orden).toEqual(["fecha", "DESC"]);
        const porCodigo = { ...anterior, orden: ["id", "ASC"] } as unknown as Criteria;
        expect(ordenSoloPorColumnasDelServidor(porCodigo, anterior)).toBe(porCodigo);
    });
});

describe("proveedor por defecto al pegar", () => {
    const deProveedor = (referencia: string, proveedorId: string | null): ArticuloTallas =>
        ({ ...camisa, referencia, proveedorId, nombreProveedor: proveedorId ? `Prov ${proveedorId}` : null });
    const articulos = [deProveedor("A1", "P1"), deProveedor("A2", "P2"), deProveedor("A3", null), deProveedor("A4", "P1")];
    const filas = resolverPegado(parsearPegado("Referencia\tS\nA1\t1\nA2\t2\nA3\t3\nA4\t4\nNOEXISTE\t1").filas, articulos);

    test("lista los proveedores por defecto por orden de aparición, con cuántos artículos", () => {
        expect(proveedoresPorDefecto(filas)).toEqual([
            { id: "P1", nombre: "Prov P1", articulos: 2 },
            { id: "P2", nombre: "Prov P2", articulos: 1 },
        ]);
    });

    test("sin incluir los demás, solo se importan los del proveedor elegido", () => {
        const r = aplicarProveedorPegado(filas, { id: "P1", nombre: "Prov P1" }, false);
        expect(filasValidas(r).map((f) => f.referencia)).toEqual(["A1", "A4"]);
        expect(r.find((f) => f.referencia === "A2")?.excluida).toContain("P2");
        expect(r.find((f) => f.referencia === "A3")?.excluida).toContain("no tiene proveedor");
    });

    test("incluyendo los demás, todos con el proveedor elegido", () => {
        const r = aplicarProveedorPegado(filas, { id: "P2", nombre: "Prov P2" }, true);
        expect(filasValidas(r).map((f) => [f.referencia, f.proveedor?.id])).toEqual([
            ["A1", "P2"], ["A2", "P2"], ["A3", "P2"], ["A4", "P2"],
        ]);
    });

    test("las líneas nuevas toman el proveedor elegido y las que ya tenían uno lo conservan", () => {
        const r = aplicarProveedorPegado(filas, { id: "P1", nombre: "Prov P1" }, true);
        const sinProveedor = { ...destino, proveedorId: null, nombreProveedor: null };
        const yaEstaba = { ...anadirLinea([], articulos[0], { ...destino, proveedorId: "P9" })[0] };
        const rejilla = fusionarPegado([yaEstaba], r, sinProveedor);
        expect(rejilla.find((l) => l.referencia === "A1")?.proveedorId).toBe("P9");
        expect(rejilla.find((l) => l.referencia === "A2")?.proveedorId).toBe("P1");
    });
});

describe("resumen de planes", () => {
    test("porcentaje redondeado y sin total un guion", () => {
        expect(porcentajeResumen(1700, 1700)).toBe("100 %");
        expect(porcentajeResumen(1, 3)).toBe("33 %");
        expect(porcentajeResumen(5, 0)).toBe("—");
    });

    test("ámbito: seleccionados o filtros", () => {
        expect(ambitoResumen(0)).toBe("Planes según los filtros aplicados");
        expect(ambitoResumen(1)).toBe("1 plan seleccionado");
        expect(ambitoResumen(3)).toBe("3 planes seleccionados");
    });
});

describe("abreviarProveedores", () => {
    test("muestra hasta el máximo y '...' si hay más", () => {
        expect(abreviarProveedores("502171 | 010042 | 300001", 2)).toBe("502171, 010042...");
        expect(abreviarProveedores("502171 | 010042", 2)).toBe("502171, 010042");
        expect(abreviarProveedores("PREMAN, S.L. | GALAXY SUN", 1)).toBe("PREMAN, S.L....");
        expect(abreviarProveedores("PREMAN, S.L.", 1)).toBe("PREMAN, S.L.");
    });

    test("sin proveedores, vacío", () => {
        expect(abreviarProveedores(null, 2)).toBe("");
        expect(abreviarProveedores("", 1)).toBe("");
    });
});

describe("listaProveedores", () => {
    test("todos los proveedores, uno por línea (para el título al pasar el ratón)", () => {
        expect(listaProveedores("PREMAN, S.L. | GALAXY SUN")).toBe("PREMAN, S.L.\nGALAXY SUN");
        expect(listaProveedores(null)).toBe("");
    });
});

describe("ORDEN_PLANES", () => {
    test("abiertos primero, luego por fecha descendente y código del plan", () => {
        expect(ORDEN_PLANES).toEqual(["estado", "ASC", "fecha", "DESC", "id", "ASC"]);
    });
});
