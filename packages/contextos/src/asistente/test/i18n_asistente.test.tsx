import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { tAsistente } from "../i18n/index.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Asistente en español e inglés", () => {
    test("textos del chat, del historial y del modo voz en el idioma activo", async () => {
        expect(tAsistente("chat.nuevaConversacion")).toBe("Nueva conversación");
        expect(tAsistente("historial.seguroBorrar", { titulo: "Pedidos" })).toBe(
            "¿Seguro que quieres borrar \"Pedidos\"? Esta acción no se puede deshacer.");
        await cambiarIdioma("en");
        expect(tAsistente("chat.nuevaConversacion")).toBe("New conversation");
        expect(tAsistente("chat.errorDelServidor", { estado: 500 })).toBe("Server error: 500");
        expect(tAsistente("voz.hablarConElAsistente")).toBe("Talk to the assistant");
    });
});
