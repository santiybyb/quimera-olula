import { beforeEach, describe, expect, it } from "vitest";
import { crearMenu, ElementoMenuPadre, MenuContextFactory, visibleEnMenu } from "../menu.ts";

const todo = () => true;

describe("menú sin sesión", () => {
    beforeEach(() => localStorage.clear());

    it("con sesión la entrada se ve aunque no sea pública", () => {
        expect(visibleEnMenu({ nombre: "Ventas" }, todo, true)).toBe(true);
    });

    it("sin sesión solo se ven las entradas públicas, aunque puede() lo permita todo", () => {
        expect(visibleEnMenu({ nombre: "Ventas" }, todo, false)).toBe(false);
        expect(visibleEnMenu({ nombre: "Catálogo", publico: true }, todo, false)).toBe(true);
    });

    it("una entrada pública sigue sujeta a su regla", () => {
        expect(visibleEnMenu({ nombre: "Catálogo", publico: true, regla: "x" }, () => false, false)).toBe(false);
    });

    it("crearMenu hereda publico de grupo a pantallas y de pantalla a grupo", () => {
        const factory = {
            Publico: { menu: {
                "Tienda": { publico: true },
                "Tienda/Catálogo": { url: "/catalogo" },
                "Ayuda": {},
                "Ayuda/Contacto": { url: "/contacto", publico: true },
                "Ayuda/Interna": { url: "/interna" },
            } },
        } as unknown as Record<string, MenuContextFactory>;
        const [tienda, ayuda] = crearMenu(factory) as ElementoMenuPadre[];
        expect(tienda.subelementos[0].publico).toBe(true);
        expect(ayuda.publico).toBe(true);
        expect(ayuda.subelementos.map((e) => !!e.publico)).toEqual([true, false]);
    });
});
