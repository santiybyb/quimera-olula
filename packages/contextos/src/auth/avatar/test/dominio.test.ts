import { describe, expect, test } from "vitest";
import {
    cambiosDesdeAvatar,
    claveAvatar,
    errorImagenAvatar,
    normalizarInicialesAvatar,
    rutaEdicionAvatar,
    rutaImagenAvatar,
    TAMAÑO_MAX_IMAGEN_AVATAR,
} from "../dominio.ts";

describe("errorImagenAvatar", () => {
    test("admite PNG, JPEG y WebP de hasta 2 MB", () => {
        for (const type of ["image/png", "image/jpeg", "image/webp"]) {
            expect(errorImagenAvatar({ type, size: TAMAÑO_MAX_IMAGEN_AVATAR })).toBeNull();
        }
    });
    test("rechaza otros formatos", () => {
        expect(errorImagenAvatar({ type: "image/gif", size: 10 })).toBe("formato");
        expect(errorImagenAvatar({ type: "", size: 10 })).toBe("formato");
    });
    test("rechaza más de 2 MB", () => {
        expect(errorImagenAvatar({ type: "image/png", size: TAMAÑO_MAX_IMAGEN_AVATAR + 1 })).toBe("tamaño");
    });
});

describe("rutaImagenAvatar", () => {
    test("miniatura y versión", () => {
        expect(rutaImagenAvatar("usuario", "antonio", "2026-12-05T10:00:00")).toBe(
            "/auth/avatar/usuario/antonio/imagen?t=64&v=2026-12-05T10%3A00%3A00",
        );
    });
    test("tamaño completo y sin versión", () => {
        expect(rutaImagenAvatar("grupo", "compras", null, false)).toBe("/auth/avatar/grupo/compras/imagen");
    });
    test("el id se codifica", () => {
        expect(rutaImagenAvatar("grupo", "a b", "v1", false)).toBe("/auth/avatar/grupo/a%20b/imagen?v=v1");
    });
});

describe("rutaEdicionAvatar", () => {
    test("el usuario edita el de su sesión; el grupo, el suyo por id", () => {
        expect(rutaEdicionAvatar("usuario", "antonio")).toBe("/auth/mi_cuenta/avatar");
        expect(rutaEdicionAvatar("grupo", "compras")).toBe("/auth/grupo/compras/avatar");
    });
});

test("normalizarInicialesAvatar: 2 caracteres en mayúsculas", () => {
    expect(normalizarInicialesAvatar(" abc ")).toBe("AB");
    expect(normalizarInicialesAvatar("")).toBe("");
});

test("cambiosDesdeAvatar: sin avatar o con nulos, automático", () => {
    expect(cambiosDesdeAvatar(undefined)).toEqual({ color: "", iniciales: "" });
    expect(
        cambiosDesdeAvatar({ tipo: "usuario", id: "a", color: "rosa", iniciales: null, version: null }),
    ).toEqual({ color: "rosa", iniciales: "" });
});

test("claveAvatar no distingue mayúsculas del tipo", () => {
    expect(claveAvatar("GRUPO", "x")).toBe(claveAvatar("grupo", "x"));
});
