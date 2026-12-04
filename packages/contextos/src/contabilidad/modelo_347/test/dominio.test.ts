import { describe, expect, test } from "vitest";
import { RegistroModelo347 } from "../diseño.ts";
import {
    cambiosModelo347,
    conDeclarante,
    empresasDelUsuario,
    hayVariasEmpresas,
    modelo347Vacio,
    nuevoModelo347Inicial,
    nombreFicheroModelo347,
    nombreInformeModelo347,
    registrosPorEnviar,
    textoResultadoCalculo,
    validarModelo347,
} from "../dominio.ts";
import { cambiosRegistroModelo347 } from "../cambiar_registro/cambiar_registro.ts";
import { menuContabilidad } from "../../menu.ts";

const registro = (cambios: Partial<RegistroModelo347> = {}): RegistroModelo347 => ({
    id: "1",
    modeloId: "7",
    nifDeclarado: "B11111111",
    nombre: "CLIENTE SL",
    provincia: "46",
    clave: "B",
    importe: 4000,
    importeT1: 1000,
    importeT2: 3000,
    importeT3: 0,
    importeT4: 0,
    importeMetalico: 0,
    terceroId: "000001",
    emailsEnvio: "",
    estadoEnvio: " ",
    ...cambios,
});

describe("modelo 347 dominio", () => {
    test("cambiosModelo347 devuelve solo los campos editables que cambian", () => {
        const previo = { ...modelo347Vacio(), id: "7", nombre: "A", totalEntidades: 3 };
        const actual = { ...previo, nombre: "B", totalEntidades: 9, complementaria: true };

        expect(cambiosModelo347(previo, actual)).toEqual({ nombre: "B", complementaria: true });
    });

    test("una complementaria sin justificante anterior no es válida", () => {
        const modelo = { ...modelo347Vacio(), complementaria: true };

        expect(validarModelo347(modelo)).not.toBe(true);
        expect(validarModelo347({ ...modelo, justificanteAnterior: "3470000000000" })).toBe(true);
    });

    test("solo se envían los registros por enviar con email", () => {
        const registros = [
            registro({ id: "1", estadoEnvio: "Por enviar", emailsEnvio: "a@a.es" }),
            registro({ id: "2", estadoEnvio: "Por enviar", emailsEnvio: "" }),
            registro({ id: "3", estadoEnvio: "Enviado", emailsEnvio: "b@b.es" }),
            registro({ id: "4", estadoEnvio: " ", emailsEnvio: "c@c.es" }),
        ];

        expect(registrosPorEnviar(registros).map((r) => r.id)).toEqual(["1"]);
    });

    test("al cambiar un trimestre se mandan los cuatro", () => {
        const previo = registro();

        expect(cambiosRegistroModelo347(previo, { ...previo, importeT3: 50, emailsEnvio: "x@x.es" }))
            .toEqual({ emailsEnvio: "x@x.es", importeT1: 1000, importeT2: 3000, importeT3: 50, importeT4: 0 });
        expect(cambiosRegistroModelo347(previo, { ...previo, nombre: "OTRO" })).toEqual({ nombre: "OTRO" });
    });

    test("nombre del fichero de la AEAT", () => {
        expect(nombreFicheroModelo347({ ...modelo347Vacio(), anio: 2025, nif: "B00000000" }))
            .toBe("347_2025_B00000000.txt");
    });

    test("el modelo 347 está en el grupo Modelos de Finanzas, con su plugin", () => {
        expect(menuContabilidad.Modelos.area).toBe("Finanzas");
        expect(menuContabilidad["Modelos/Modelo 347"]).toEqual({
            url: "/contabilidad/modelo_347",
            regla: "contabilidad.modelo_347",
            plugin: "modelo_347",
        });
    });
});

describe("modelo 347 declarante desde la empresa", () => {
    const declarante = {
        empresaId: "2", nif: "B44555666", nombre: "Empresa Dos SL",
        telefono: "955000111", contacto: "Luis Administrador",
    };

    test("al elegir la empresa se rellenan de nuevo los datos del declarante", () => {
        const nuevo = { ...nuevoModelo347Inicial("2025", "1"), nif: "B11222333", nombre: "A mano" };

        expect(conDeclarante(nuevo, declarante)).toMatchObject({
            ejercicioId: "2025", empresaId: "2", nif: "B44555666", nombre: "Empresa Dos SL",
            telefono: "955000111", contacto: "Luis Administrador",
        });
    });

    test("el desplegable de empresas solo con varias (multiempresa)", () => {
        localStorage.setItem("whoami", JSON.stringify({
            empresas: [{ id: 1, nombre: "Uno" }, { id: 2, nombre: "Dos" }],
        }));
        expect(empresasDelUsuario()).toEqual([
            { valor: "1", descripcion: "Uno" }, { valor: "2", descripcion: "Dos" }]);
        expect(hayVariasEmpresas(empresasDelUsuario())).toBe(true);

        localStorage.setItem("whoami", JSON.stringify({ empresas: [{ id: 1, nombre: "Uno" }] }));
        expect(hayVariasEmpresas(empresasDelUsuario())).toBe(false);
        localStorage.removeItem("whoami");
    });
});

describe("modelo 347 resultado del cálculo", () => {
    test("dice cuántos registros tienen email (el cálculo también los busca)", () => {
        const texto = textoResultadoCalculo({ registros: 3, avisos: ["aviso"], conEmail: 2, sinEmail: 1 });

        expect(texto).toContain("3");
        expect(texto).toContain("2");
        expect(texto.split("\n")).toHaveLength(2);
    });
});

describe("modelo 347 informes", () => {
    test("nombre del PDF y del Excel", () => {
        const modelo = { ...modelo347Vacio(), anio: 2025 };
        expect(nombreInformeModelo347(modelo, "pdf")).toBe("modelo_347_2025.pdf");
        expect(nombreInformeModelo347(modelo, "xlsx")).toBe("modelo_347_2025.xlsx");
    });
});
