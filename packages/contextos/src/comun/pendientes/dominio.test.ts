import { describe, expect, test } from "vitest";
import { Pendiente } from "./diseño.ts";
import {
    agruparPorOrigen,
    diasDelRango,
    enlaceVinculo,
    estaVencido,
    festivosDelDia,
    horaDe,
    inicioSemana,
    moverAncla,
    pendientesDelDia,
    rangoAgenda,
    rutaPendiente,
    rutaRecurso,
    sumarMeses,
} from "./dominio.ts";

const pendiente = (cambios: Partial<Pendiente> = {}): Pendiente => ({
    id: "comun.tarea:1",
    origen: "comun.tarea",
    origenId: "1",
    titulo: "Llamar",
    descripcion: null,
    estado: "pendiente",
    responsable: { tipo: "usuario", id: "u1" },
    fecha: null,
    fechaFin: null,
    prioridad: "normal",
    creadoEn: null,
    vinculo: null,
    ...cambios,
});

describe("pendientes: vencimiento", () => {
    test("sin fecha nunca está vencido", () => {
        expect(estaVencido(pendiente(), "2026-12-04")).toBe(false);
    });

    test("vence cuando su fecha es anterior a hoy, no hoy", () => {
        expect(estaVencido(pendiente({ fecha: "2026-12-03" }), "2026-12-04")).toBe(true);
        expect(estaVencido(pendiente({ fecha: "2026-12-04T09:00:00" }), "2026-12-04")).toBe(false);
        expect(estaVencido(pendiente({ fecha: "2026-12-05" }), "2026-12-04")).toBe(false);
    });

    test("una hecha nunca está vencida", () => {
        expect(estaVencido(pendiente({ fecha: "2026-12-03", estado: "hecha" }), "2026-12-04")).toBe(false);
    });

    test("un periodo en curso no está vencido hasta que acaba", () => {
        expect(estaVencido(pendiente({ fecha: "2026-12-01", fechaFin: "2026-12-06" }), "2026-12-04")).toBe(false);
        expect(estaVencido(pendiente({ fecha: "2026-12-01", fechaFin: "2026-12-03" }), "2026-12-04")).toBe(true);
    });
});

describe("pendientes: agrupar por origen", () => {
    test("conserva el orden de aparición y usa la descripción de la fuente", () => {
        const lista = [
            pendiente({ id: "a", origen: "crm.accion" }),
            pendiente({ id: "b", origen: "comun.tarea" }),
            pendiente({ id: "c", origen: "crm.accion" }),
        ];
        const grupos = agruparPorOrigen(lista, [{ origen: "crm.accion", descripcion: "Acciones" }]);
        expect(grupos.map((g) => [g.origen, g.descripcion, g.pendientes.map((p) => p.id)])).toEqual([
            ["crm.accion", "Acciones", ["a", "c"]],
            ["comun.tarea", "comun.tarea", ["b"]],
        ]);
    });
});

describe("pendientes: rutas", () => {
    test("cada origen conocido lleva a su pantalla", () => {
        expect(rutaPendiente(pendiente({ origenId: "t 1" }))).toBe("/comun/tarea?id=t%201");
        expect(rutaPendiente(pendiente({ origen: "crm.accion", origenId: "7" }))).toBe("/crm/accion?id=7");
        expect(rutaPendiente(pendiente({ origen: "comun.hitl_cola", origenId: "9" }))).toBe("/comun/hitl-cola");
        expect(rutaPendiente(pendiente({ origen: "otro.cosa" }))).toBeNull();
    });

    test("los recursos vinculables abren su detalle", () => {
        expect(rutaRecurso("ventas.cliente", "000001")).toBe("/ventas/cliente?id=000001");
        expect(rutaRecurso("crm.oportunidad_venta", "5")).toBe("/crm/oportunidadventa?id=5");
        expect(rutaRecurso("crm.lead", "3")).toBe("/crm/lead?id=3");
        expect(rutaRecurso("proyectos.proyecto", "p1")).toBe("/proyectos/proyecto?id=p1");
        expect(rutaRecurso("inventado.recurso", "1")).toBeNull();
    });
});

describe("pendientes: enlace del vínculo", () => {
    const vinculo = { recurso: "ventas.cliente", id: "000001", descripcion: "Acme" };

    test("habilitado con permiso de lectura del recurso", () => {
        const reglas: string[] = [];
        const enlace = enlaceVinculo(vinculo, (r) => { reglas.push(r); return true; });
        expect(enlace).toEqual({ ruta: "/ventas/cliente?id=000001", habilitado: true, texto: "Acme" });
        expect(reglas).toEqual(["ventas.cliente.leer"]);
    });

    test("deshabilitado sin permiso, pero conserva la ruta", () => {
        const enlace = enlaceVinculo(vinculo, () => false);
        expect(enlace.habilitado).toBe(false);
        expect(enlace.ruta).toBe("/ventas/cliente?id=000001");
    });

    test("recurso desconocido: sin ruta y deshabilitado; sin descripción muestra el id", () => {
        const enlace = enlaceVinculo({ recurso: "x.y", id: "9", descripcion: null }, () => true);
        expect(enlace).toEqual({ ruta: null, habilitado: false, texto: "9" });
    });
});

describe("agenda: fechas", () => {
    test("el lunes de una semana", () => {
        expect(inicioSemana("2026-12-04")).toBe("2026-11-30"); // viernes
        expect(inicioSemana("2026-11-30")).toBe("2026-11-30");
        expect(inicioSemana("2026-12-06")).toBe("2026-11-30"); // domingo
    });

    test("rango de la semana y del mes", () => {
        expect(rangoAgenda("semana", "2026-12-04")).toEqual({ desde: "2026-11-30", hasta: "2026-12-06" });
        // diciembre 2026: 1 es martes, 31 es jueves
        expect(rangoAgenda("mes", "2026-12-15")).toEqual({ desde: "2026-11-30", hasta: "2027-01-03" });
        expect(diasDelRango("2026-11-30", "2027-01-03")).toHaveLength(35);
    });

    test("navegación por semanas y por meses", () => {
        expect(moverAncla("semana", "2026-12-30", 1)).toBe("2027-01-06");
        expect(moverAncla("semana", "2026-12-04", -1)).toBe("2026-11-27");
        expect(moverAncla("mes", "2026-12-31", 1)).toBe("2027-01-01");
        expect(sumarMeses("2026-03-31", -1)).toBe("2026-02-01");
    });

    test("pendientes y festivos de un día", () => {
        const periodo = pendiente({ id: "p", fecha: "2026-12-02", fechaFin: "2026-12-04" });
        const puntual = pendiente({ id: "q", fecha: "2026-12-04T10:30:00" });
        const sinFecha = pendiente({ id: "r" });
        const lista = [periodo, puntual, sinFecha];
        expect(pendientesDelDia(lista, "2026-12-03").map((p) => p.id)).toEqual(["p"]);
        expect(pendientesDelDia(lista, "2026-12-04").map((p) => p.id)).toEqual(["p", "q"]);
        expect(pendientesDelDia(lista, "2026-12-05")).toEqual([]);
        const festivos = [{ fecha: "2026-12-08", tipo: "FESTIVO", descripcion: "Inmaculada" }];
        expect(festivosDelDia(festivos, "2026-12-08")).toHaveLength(1);
        expect(festivosDelDia(festivos, "2026-12-09")).toHaveLength(0);
    });

    test("hora de un ISO", () => {
        expect(horaDe("2026-12-04T10:30:00")).toBe("10:30");
        expect(horaDe("2026-12-04")).toBeNull();
        expect(horaDe(null)).toBeNull();
    });
});
