import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { ItemOrdenAlmacen } from "../diseño.ts";
import { ordenVacia } from "../dominio.ts";
import { ContextoMaestroOrden } from "../vistas/maestro/maquina.ts";

vi.mock("../infraestructura.ts", () => ({
    getOrden: vi.fn(async (id: string) => ({ ...ordenVacia(), id, tipo: "TRASPASO", estado: "PENDIENTE" })),
    getOrdenes: vi.fn(),
    adquirirOrden: vi.fn(),
}));

const { incluirOrdenCreada } = await import("../vistas/maestro/maestro.ts");

const entrada = { id: "E0000002", tipo: "ENTRADA", estado: "TERMINADA" } as ItemOrdenAlmacen;

const contexto = (): ContextoMaestroOrden => ({
    estado: "INICIAL",
    ordenes: { ...listaActivaEntidadesInicial<ItemOrdenAlmacen>("E0000002"), lista: [entrada], total: 1 },
});

const ctx = (r: unknown) => (Array.isArray(r) ? r[0] : r) as ContextoMaestroOrden;

describe("[orden-creada-maestro] la colocación creada desde una entrada", () => {
    test("entra en la lista y, desde su enlace, se abre", async () => {
        const r = ctx(await incluirOrdenCreada(contexto(), { id: "T0000010", abrir: true }));

        expect(r.ordenes.lista.map((o) => o.id)).toEqual(["T0000010", "E0000002"]);
        expect(r.ordenes.total).toBe(2);
        expect(r.ordenes.activo).toBe("T0000010");
    });

    test("al cerrar el aviso entra en la lista y sigue abierta la entrada", async () => {
        const r = ctx(await incluirOrdenCreada(contexto(), { id: "T0000010", abrir: false }));

        expect(r.ordenes.lista.map((o) => o.id)).toEqual(["T0000010", "E0000002"]);
        expect(r.ordenes.activo).toBe("E0000002");
    });

    test("si ya estaba en la lista no se repite", async () => {
        const c = contexto();
        c.ordenes.lista = [{ ...entrada, id: "T0000010" }, entrada];
        c.ordenes.total = 2;
        const r = ctx(await incluirOrdenCreada(c, { id: "T0000010", abrir: true }));

        expect(r.ordenes.lista).toHaveLength(2);
        expect(r.ordenes.total).toBe(2);
    });
});
