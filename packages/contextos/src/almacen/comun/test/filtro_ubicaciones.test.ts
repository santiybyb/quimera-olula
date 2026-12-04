import { describe, expect, test } from "vitest";
import { filtroUbicaciones } from "../dominio.ts";

describe("[ubicacion-filtro] ubicaciones por zona, función de zona y almacén", () => {
  test("sin nada que filtrar no añade cláusulas", () => {
    expect(filtroUbicaciones({})).toEqual([]);
    expect(filtroUbicaciones({ zonaId: [], funcionZona: [], almacenId: null })).toEqual([]);
  });

  test("muelles de recepción de un almacén", () => {
    expect(filtroUbicaciones({ funcionZona: "RECEPCION", almacenId: "ALM" })).toEqual([
      ["zona_funcion", "=", "RECEPCION"],
      ["almacen_id", "=", "ALM"],
    ]);
  });

  test("varias zonas o funciones con «in»", () => {
    expect(filtroUbicaciones({ zonaId: ["1", "2"], funcionZona: ["PICKING", "RESERVA"] })).toEqual([
      ["zona_id", "in", ["1", "2"]],
      ["zona_funcion", "in", ["PICKING", "RESERVA"]],
    ]);
  });

  test("una zona concreta", () => {
    expect(filtroUbicaciones({ zonaId: "7" })).toEqual([["zona_id", "=", "7"]]);
  });
});
