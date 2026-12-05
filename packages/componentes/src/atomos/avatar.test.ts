import { describe, expect, test } from "vitest";
import {
  esTonoAvatar,
  inicialesAvatar,
  inicialesDe,
  TONOS_AVATAR,
  tonoAvatar,
  tonoPorDefecto,
} from "./avatar.ts";

describe("inicialesDe", () => {
  test("dos palabras: la primera letra de cada una", () => {
    expect(inicialesDe("Antonio Pérez")).toBe("AP");
    expect(inicialesDe("  ana   maría  luz ")).toBe("AM");
  });
  test("una palabra: sus dos primeras letras", () => {
    expect(inicialesDe("compras")).toBe("CO");
    expect(inicialesDe("x")).toBe("X");
  });
  test("sin nombre, vacío", () => {
    expect(inicialesDe("")).toBe("");
    expect(inicialesDe(undefined)).toBe("");
  });
});

describe("inicialesAvatar", () => {
  test("las elegidas mandan, máximo 2 y en mayúsculas", () => {
    expect(inicialesAvatar("Antonio Pérez", "xyz")).toBe("XY");
  });
  test("vacías o nulas: las del nombre", () => {
    expect(inicialesAvatar("Antonio Pérez", "")).toBe("AP");
    expect(inicialesAvatar("Antonio Pérez", null)).toBe("AP");
  });
});

describe("tonoPorDefecto", () => {
  test("es estable y válido", () => {
    expect(tonoPorDefecto("antonio")).toBe(tonoPorDefecto("antonio"));
    expect(esTonoAvatar(tonoPorDefecto("antonio"))).toBe(true);
  });
  test("coincide con la propuesta visual (antonio → h % 8)", () => {
    let h = 0;
    for (const c of "antonio") h = (h * 31 + c.charCodeAt(0)) % 997;
    expect(tonoPorDefecto("antonio")).toBe(TONOS_AVATAR[h % 8]);
  });
  test("reparte ids distintos entre varios tonos", () => {
    const tonos = new Set(["a", "b", "c", "d", "e", "f", "g", "h", "ana", "luis"].map(tonoPorDefecto));
    expect(tonos.size).toBeGreaterThan(3);
  });
  test("sin semilla no falla", () => {
    expect(esTonoAvatar(tonoPorDefecto(undefined))).toBe(true);
  });
});

describe("tonoAvatar", () => {
  test("un tono válido se respeta", () => {
    expect(tonoAvatar("rosa", "x")).toBe("rosa");
  });
  test("un tono desconocido o ausente cae al hash de la semilla, y si no, del nombre", () => {
    expect(tonoAvatar("fucsia", "antonio")).toBe(tonoPorDefecto("antonio"));
    expect(tonoAvatar(null, "", "Compras")).toBe(tonoPorDefecto("Compras"));
  });
});
