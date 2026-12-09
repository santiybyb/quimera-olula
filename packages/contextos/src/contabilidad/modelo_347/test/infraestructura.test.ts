import { describe, expect, test } from "vitest";
import {
    cambiosModelo347AApi,
    cambiosRegistroAApi,
    modelo347DesdeApi,
    nuevoModelo347AApi,
    registroModelo347DesdeApi,
    urlHojaModelo347,
    urlReportModelo347,
} from "../infraestructura.ts";
import { nuevoModelo347Inicial } from "../dominio.ts";

describe("modelo 347 infraestructura", () => {
    test("modelo347DesdeApi mapea la cabecera", () => {
        const modelo = modelo347DesdeApi({
            id: "4", anio: 2025, ejercicio_id: "2025", nif: "B00000000", nombre: "DECLARANTE SL",
            origen: "Contabilidad", complementaria: false, sustitutiva: true, total_entidades: 12,
            importe_total: 98765.4, justificante_anterior: null, serie_id: null,
        });

        expect(modelo).toMatchObject({
            id: "4", anio: 2025, origen: "Contabilidad", sustitutiva: true,
            justificanteAnterior: "", serieId: "", totalEntidades: 12, importeTotal: 98765.4,
        });
    });

    test("registroModelo347DesdeApi mapea emails y estado de envío", () => {
        const base = {
            id: "9", modelo_id: "4", nif_declarado: "A22222222", nombre: "PROVEEDOR SA",
            provincia: null, clave: "A", importe: 5000, importe_t1: 5000, importe_t2: 0,
            importe_t3: 0, importe_t4: 0, importe_metalico: 0, tercero_id: "P00001",
        };

        expect(registroModelo347DesdeApi({ ...base, emails_envio: "p@p.es", estado_envio: "Por enviar" }))
            .toMatchObject({ clave: "A", emailsEnvio: "p@p.es", estadoEnvio: "Por enviar", terceroId: "P00001" });
        expect(registroModelo347DesdeApi({ ...base, emails_envio: null, estado_envio: null }))
            .toMatchObject({ emailsEnvio: "", estadoEnvio: " " });
    });

    test("los cambios van en snake_case y los vacíos opcionales como null", () => {
        expect(cambiosModelo347AApi({ justificanteAnterior: "", serieId: "A", importeMinimo: 3500 }))
            .toEqual({ justificante_anterior: null, serie_id: "A", importe_minimo: 3500 });
        expect(cambiosRegistroAApi({ emailsEnvio: "", estadoEnvio: "Enviado", importeT2: 10 }))
            .toEqual({
                emails_envio: null, estado_envio: "Enviado",
                importe_t1: 0, importe_t2: 10, importe_t3: 0, importe_t4: 0,
            });
    });

    test("nuevoModelo347AApi", () => {
        const nuevo = { ...nuevoModelo347Inicial("2025", "3"), nif: "B00000000", nombre: "EMPRESA" };

        expect(nuevoModelo347AApi(nuevo)).toEqual({
            ejercicio_id: "2025", empresa_id: "3", nif: "B00000000", nombre: "EMPRESA", telefono: "",
            contacto: "", justificante: "", origen: "Facturación", serie_id: null,
        });
    });

    test("urls del PDF y del Excel", () => {
        expect(urlReportModelo347("7")).toMatch(/\/contabilidad\/modelo_347\/7\/report$/);
        expect(urlHojaModelo347("7")).toMatch(/\/contabilidad\/modelo_347\/7\/hoja\?formato=xlsx$/);
    });
});
