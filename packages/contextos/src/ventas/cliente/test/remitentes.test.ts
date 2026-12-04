import { CrmContacto } from "#/ventas/cliente/diseño.ts";
import {
    alternarContacto,
    destinatarios,
    remitentesVacios,
    textoDestinatarios,
} from "#/ventas/cliente/detalle/remitentes/dominio.ts";
import { describe, expect, test } from "vitest";

const contacto = (id: string, nombre: string, email: string): CrmContacto => ({
    id,
    nombre,
    cargo: "",
    email,
    telefono1: "",
    telefono2: "",
    observaciones: "",
});

const ana = contacto("000001", "Ana", "ana@prueba.es");
const luis = contacto("000002", "Luis", "");
const agenda = [ana, luis];

describe("remitentes del cliente", () => {
    test("los destinatarios de un tipo salen en el orden en que se eligieron", () => {
        const remitentes = { ...remitentesVacios, facturascli: ["000002", "000001"] };

        expect(destinatarios(remitentes, "facturascli", agenda)).toEqual([luis, ana]);
        expect(destinatarios(remitentes, "pedidoscli", agenda)).toEqual([]);
    });

    test("un contacto que ya no está en la agenda no sale", () => {
        const remitentes = { ...remitentesVacios, albaranescli: ["000001", "999999"] };

        expect(destinatarios(remitentes, "albaranescli", agenda)).toEqual([ana]);
    });

    test("el texto son los emails separados por punto y coma, o el nombre si no hay email", () => {
        expect(textoDestinatarios([ana, luis], "sin email")).toBe("ana@prueba.es; Luis (sin email)");
        expect(textoDestinatarios([], "sin email")).toBe("");
    });

    test("marcar añade al final y desmarcar quita", () => {
        expect(alternarContacto(["000001"], "000002")).toEqual(["000001", "000002"]);
        expect(alternarContacto(["000001", "000002"], "000001")).toEqual(["000002"]);
    });
});
