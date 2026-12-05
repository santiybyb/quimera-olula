import { beforeEach, describe, expect, test, vi } from "vitest";

const blob = vi.fn();
const get = vi.fn();
const patch = vi.fn();
const put = vi.fn();

vi.mock("@olula/lib/api/rest_api.ts", () => ({
    RestAPI: { blob: (...a: unknown[]) => blob(...a), get: (...a: unknown[]) => get(...a), patch: (...a: unknown[]) => patch(...a), put: (...a: unknown[]) => put(...a), delete: vi.fn() },
}));

import { avatarDesdeApi, getAvatares, getImagenAvatar, patchAvatar, putImagenAvatar, vaciarCacheImagenesAvatar } from "../infraestructura.ts";

beforeEach(() => {
    vi.clearAllMocks();
    vaciarCacheImagenesAvatar();
    URL.createObjectURL = vi.fn(() => "blob:avatar");
});

describe("avatares", () => {
    test("el tipo llega en mayúsculas o minúsculas y se normaliza", () => {
        expect(avatarDesdeApi({ tipo: "GRUPO", id: "c", color: null, iniciales: null, version: null }).tipo).toBe("grupo");
        expect(avatarDesdeApi({ tipo: "USUARIO", id: "a", color: "rosa", iniciales: "AP", version: "v" })).toEqual({
            tipo: "usuario", id: "a", color: "rosa", iniciales: "AP", version: "v",
        });
    });

    test("getAvatares lee GET /auth/avatar", async () => {
        get.mockResolvedValue({ datos: [{ tipo: "usuario", id: "a", color: null, iniciales: null, version: null }] });
        expect(await getAvatares()).toHaveLength(1);
        expect(get).toHaveBeenCalledWith("/auth/avatar");
    });

    test("patchAvatar manda null en lo automático", async () => {
        await patchAvatar("grupo", "compras", { color: "", iniciales: "CO" });
        expect(patch).toHaveBeenCalledWith("/auth/grupo/compras/avatar", { color: null, iniciales: "CO" }, expect.any(String));
    });

    test("putImagenAvatar sube multipart con el campo imagen", async () => {
        await putImagenAvatar("usuario", "a", new File(["x"], "f.png", { type: "image/png" }));
        const [ruta, cuerpo] = put.mock.calls[0];
        expect(ruta).toBe("/auth/mi_cuenta/avatar/imagen");
        expect((cuerpo as FormData).get("imagen")).toBeInstanceOf(File);
    });
});

describe("getImagenAvatar", () => {
    test("pide la imagen con la sesión (blob) y la cachea por ruta", async () => {
        blob.mockResolvedValue(new Blob(["x"]));
        const a = await getImagenAvatar("usuario", "a", "v1");
        const b = await getImagenAvatar("usuario", "a", "v1");
        expect(a).toBe("blob:avatar");
        expect(b).toBe("blob:avatar");
        expect(blob).toHaveBeenCalledTimes(1);
        await getImagenAvatar("usuario", "a", "v2");
        expect(blob).toHaveBeenCalledTimes(2);
    });

    test("sin imagen (404) devuelve null y se puede reintentar", async () => {
        blob.mockRejectedValue({ estado: 404 });
        expect(await getImagenAvatar("usuario", "a", "v1")).toBeNull();
        await getImagenAvatar("usuario", "a", "v1");
        expect(blob).toHaveBeenCalledTimes(2);
    });
});
