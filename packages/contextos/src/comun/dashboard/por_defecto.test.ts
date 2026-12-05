import { COLUMNAS_REJILLA, compactar } from "@olula/componentes/rejilla/dominio.ts";
import { componentesVisibles, dashboardPorDefecto, problemaComponente } from "./dominio.ts";
import { CLAVES_MODULO, DASHBOARDS_POR_DEFECTO } from "./por_defecto.ts";

describe("dashboards por defecto", () => {
  test("hay Inicio, uno por módulo del menú y el del backoffice SaaS", () => {
    expect(Object.keys(DASHBOARDS_POR_DEFECTO).sort()).toEqual(
      ["inicio", "saas", ...CLAVES_MODULO].sort()
    );
  });

  Object.entries(DASHBOARDS_POR_DEFECTO).forEach(([clave, { componentes }]) => {
    test(`${clave}: componentes completos, sin ids repetidos ni solapes`, () => {
      componentes.forEach((c) => expect([c.id, problemaComponente(c)]).toEqual([c.id, null]));
      const ids = componentes.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      componentes.forEach((c) => expect(c.x + c.w).toBeLessThanOrEqual(COLUMNAS_REJILLA));
      // Ya colocados: compactar no mueve nada (ni solapes ni huecos que rellenar).
      expect(compactar(componentes)).toEqual(componentes);
    });
  });

  test("solo muestra lo que el usuario puede ver", () => {
    const inicio = DASHBOARDS_POR_DEFECTO.inicio;
    const soloVentas = componentesVisibles(inicio.componentes, ["ventas.factura", "ventas.pedido"]);
    // Pendientes y agenda no consultan datos agregados: salen siempre.
    expect(soloVentas.map((c) => c.id)).toEqual([
      "pendientes",
      "agenda",
      "facturado_mes",
      "pedidos_pendientes",
      "evolucion",
      "pedidos_estado",
      "top_clientes",
      "mapa_ventas",
    ]);
    const texto = { ...inicio.componentes[0], id: "nota", tipo: "texto" as const, consultas: [] };
    expect(componentesVisibles([texto], [])).toEqual([texto]);
  });

  test("la Inicio lleva pendientes y agenda arriba, sin consultas", () => {
    const { componentes } = DASHBOARDS_POR_DEFECTO.inicio;
    const pendientes = componentes.find((c) => c.tipo === "pendientes");
    const agenda = componentes.find((c) => c.tipo === "agenda");
    expect([pendientes?.y, agenda?.y]).toEqual([0, 0]);
    expect([pendientes?.consultas, agenda?.consultas]).toEqual([[], []]);
    const debajo = componentes.filter((c) => c !== pendientes && c !== agenda);
    debajo.forEach((c) => expect(c.y).toBeGreaterThanOrEqual((pendientes?.h ?? 0)));
  });

  test("sin versión del usuario: el de código, sin id y propio (se puede personalizar)", () => {
    const dashboard = dashboardPorDefecto("ventas", DASHBOARDS_POR_DEFECTO.ventas, []);
    expect(dashboard).toMatchObject({ id: "", clave: "ventas", nombre: "Ventas", esPropio: true });
    expect(dashboard.componentes).toEqual([]);
  });
});
