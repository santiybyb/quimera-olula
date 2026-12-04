import { beforeEach, describe, expect, test, vi } from "vitest";
import { FormaEnvioTienda } from "#/tienda_admin/forma_envio/diseño.ts";

const getFormaEnvio = vi.fn();
const getFormasEnvio = vi.fn();
const patchFormaEnvio = vi.fn();

vi.mock("#/tienda_admin/forma_envio/infraestructura.ts", () => ({
    getFormaEnvio: (...a: unknown[]) => getFormaEnvio(...a),
    getFormasEnvio: (...a: unknown[]) => getFormasEnvio(...a),
    patchFormaEnvio: (...a: unknown[]) => patchFormaEnvio(...a),
}));

const d = await import("#/tienda_admin/forma_envio/detalle/detalle.ts");
const { getMaquina } = await import("#/tienda_admin/forma_envio/detalle/maquina.ts");
const m = await import("#/tienda_admin/forma_envio/maestro/maestro.ts");
const { getMaquina: getMaquinaMaestro } = await import("#/tienda_admin/forma_envio/maestro/maquina.ts");

const forma = (extra: Partial<FormaEnvioTienda> = {}): FormaEnvioTienda => ({
    id: "4", websiteId: 1, codigo: "padres", nombre: "Padres", descripcion: "",
    tipo: "RECOGIDA", orden: 2, activo: true, entregaPadres: false, ...extra,
});

const edicion = { nombre: "Padres", descripcion: "", orden: 2, activo: true, entregaPadres: false };

beforeEach(() => {
    getFormaEnvio.mockReset();
    getFormasEnvio.mockReset();
    patchFormaEnvio.mockReset();
});

describe("[tienda_admin-forma_envio-maestro-01] Listado del website activo", () => {
    test("tienda_admin_forma_envio_maestro_01_al_cambiar_de_website_recarga", async () => {
        getFormasEnvio.mockResolvedValue([forma()]);
        const ctx = { estado: "INICIAL" as const, websiteId: null, formas: { lista: [], total: 0, activo: "9", criteria: { filtro: [], orden: [], paginacion: { limite: 50, pagina: 1 } } } };
        const conWebsite = await m.cambiarWebsite(ctx, 2);
        const r = await m.recargarFormas(conWebsite as typeof ctx);
        expect(getFormasEnvio).toHaveBeenCalledWith(2);
        expect((r as typeof ctx).formas.lista).toHaveLength(1);
        expect((conWebsite as typeof ctx).formas.activo).toBeUndefined();
        expect(getMaquinaMaestro().INICIAL.website_cambiado).toEqual([m.cambiarWebsite, m.recargarFormas]);
    });
});

describe("[tienda_admin-forma_envio-crear-01] Tras crear se abre en el detalle", () => {
    test("tienda_admin_forma_envio_crear_01_incluye_y_activa_la_nueva", async () => {
        getFormaEnvio.mockResolvedValue(forma({ id: "8" }));
        const ctx = { estado: "CREANDO" as const, websiteId: 1, formas: { lista: [forma()], total: 1, activo: undefined, criteria: { filtro: [], orden: [], paginacion: { limite: 50, pagina: 1 } } } };
        const r = (await m.incluirFormaCreadaPorId(ctx, "8")) as typeof ctx;
        expect(r.estado).toBe("INICIAL");
        expect(r.formas.lista.map((f) => f.id)).toEqual(["4", "8"]);
        expect(r.formas.activo).toBe("8");
        expect(getMaquinaMaestro().CREANDO.forma_envio_creada).toBe(m.incluirFormaCreadaPorId);
    });
});

describe("[tienda_admin-forma_envio-detalle-01] Guardar el detalle", () => {
    test("tienda_admin_forma_envio_detalle_01_sin_cambios_no_llama_al_servidor", async () => {
        expect(await d.guardarDatos(forma(), edicion)).toBe(false);
        expect(patchFormaEnvio).not.toHaveBeenCalled();
    });

    test("tienda_admin_forma_envio_detalle_01_con_cambios_llama_a_patch_y_refresca", async () => {
        expect(await d.guardarDatos(forma(), { ...edicion, entregaPadres: true })).toBe(true);
        expect(patchFormaEnvio).toHaveBeenCalledWith("4", { entregaPadres: true });
        expect(getMaquina().ABIERTO.forma_envio_guardada).toEqual([d.refrescarForma]);
    });

    test("tienda_admin_forma_envio_detalle_01_refrescar_avisa_al_maestro", async () => {
        getFormaEnvio.mockResolvedValue(forma({ nombre: "Otra" }));
        const [r, eventos] = (await d.refrescarForma({ estado: "ABIERTO", forma: forma() })) as [{ forma: FormaEnvioTienda }, unknown[][]];
        expect(r.forma.nombre).toBe("Otra");
        expect(eventos[0][0]).toBe("forma_envio_cambiada");
    });
});
