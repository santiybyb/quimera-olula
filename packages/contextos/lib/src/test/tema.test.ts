import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { aplicarTema, cambiarTema, esOscuro, temaGuardado, useTema } from "../tema.ts";

const simularSistema = (oscuro: boolean) => {
    window.matchMedia = vi.fn().mockReturnValue({
        matches: oscuro,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }) as unknown as typeof window.matchMedia;
};

afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.tema;
});

describe("tema", () => {
    test("sin preferencia guardada sigue al sistema", () => {
        expect(temaGuardado()).toBe("auto");
        simularSistema(true);
        expect(esOscuro()).toBe(true);
        simularSistema(false);
        expect(esOscuro()).toBe(false);
    });

    test("un valor guardado desconocido cuenta como auto", () => {
        localStorage.setItem("quimera-preferencias", JSON.stringify({ tema: "morado" }));
        expect(temaGuardado()).toBe("auto");
    });

    test("cambiarTema guarda la preferencia sin pisar las demás y marca <html>", () => {
        localStorage.setItem("quimera-preferencias", JSON.stringify({ otra: 1 }));
        cambiarTema("oscuro");
        expect(JSON.parse(localStorage.getItem("quimera-preferencias")!)).toEqual({ otra: 1, tema: "oscuro" });
        expect(document.documentElement.dataset.tema).toBe("oscuro");
        expect(esOscuro()).toBe(true);
    });

    test("auto quita la marca de <html>", () => {
        aplicarTema("claro");
        expect(document.documentElement.dataset.tema).toBe("claro");
        aplicarTema("auto");
        expect(document.documentElement.dataset.tema).toBeUndefined();
    });

    test("useTema se entera de los cambios hechos desde otro componente", () => {
        simularSistema(false);
        const { result } = renderHook(() => useTema());
        expect(result.current).toMatchObject({ tema: "auto", oscuro: false });
        act(() => cambiarTema("oscuro"));
        expect(result.current).toMatchObject({ tema: "oscuro", oscuro: true });
    });
});
