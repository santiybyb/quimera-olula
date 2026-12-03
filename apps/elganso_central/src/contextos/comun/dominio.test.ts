import { etiquetaOpcion, filtrarOpciones } from "./dominio.ts";

const opciones = [
    { valor: "CNP", descripcion: "Clientes nacionales Península" },
    { valor: "PNP", descripcion: "Proveedores nacionales Península" },
    { valor: "PUE", descripcion: "Proveedores UE" },
];

describe("filtrarOpciones", () => {
    test("sin texto, todas", () => {
        expect(filtrarOpciones(opciones, "  ")).toEqual(opciones);
    });

    test("por código o descripción, sin acentos ni mayúsculas", () => {
        expect(filtrarOpciones(opciones, "peninsula").map((o) => o.valor)).toEqual(["CNP", "PNP"]);
        expect(filtrarOpciones(opciones, "proveedores ue").map((o) => o.valor)).toEqual(["PUE"]);
    });

    test("primero las que empiezan por el texto en el código", () => {
        expect(filtrarOpciones(opciones, "p").map((o) => o.valor)).toEqual(["PNP", "PUE", "CNP"]);
    });
});

describe("etiquetaOpcion", () => {
    test("código y descripción", () => {
        expect(etiquetaOpcion({ valor: "EUR", descripcion: "Euro" })).toBe("EUR - Euro");
        expect(etiquetaOpcion({ valor: "EUR", descripcion: "" })).toBe("EUR");
        expect(etiquetaOpcion({ valor: "EUR", descripcion: "EUR" })).toBe("EUR");
    });
});
