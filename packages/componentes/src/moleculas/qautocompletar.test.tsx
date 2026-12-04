import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { QAutocompletar } from "./qautocompletar.tsx";

const opciones = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ valor: `${i + 1}`, descripcion: `M${i + 1}` }));

const conOpciones = (n: number) => vi.fn(async (_texto: string, id?: string) =>
  id ? opciones(n).filter((o) => o.valor === id) : opciones(n));

describe("[qautocompletar-precarga] pocas opciones: selector o valor fijo", () => {
  test("sin precarga es un autocompletar y no pide opciones al montarse", () => {
    const obtener = conOpciones(3);
    render(<QAutocompletar nombre="u" label="Muelle" valor="" obtenerOpciones={obtener} />);

    expect(screen.queryByRole("combobox")).toBeInTheDocument();
    expect(document.querySelector("select")).toBeNull();
    expect(obtener).not.toHaveBeenCalled();
  });

  test("más opciones que el umbral: sigue siendo un autocompletar", async () => {
    const obtener = conOpciones(4);
    render(<QAutocompletar nombre="u" label="Muelle" valor="" obtenerOpciones={obtener}
      precargar={{ umbral: 3 }} />);

    await waitFor(() => expect(obtener).toHaveBeenCalledWith(""));
    expect(document.querySelector("select")).toBeNull();
  });

  test("hasta el umbral: selector con las opciones", async () => {
    render(<QAutocompletar nombre="u" label="Muelle" valor="" obtenerOpciones={conOpciones(3)}
      precargar={{ umbral: 3 }} />);

    const select = await waitFor(() => {
      const s = document.querySelector("select");
      expect(s).not.toBeNull();
      return s!;
    });
    expect([...select.options].map((o) => o.text)).toEqual(["--", "M1", "M2", "M3"]);
  });

  test("una sola y fijarUnica: rellena el campo vacío y lo muestra sin poder cambiarlo", async () => {
    const onChange = vi.fn();
    render(<QAutocompletar nombre="u" label="Muelle" valor="" obtenerOpciones={conOpciones(1)}
      precargar={{ umbral: 3, fijarUnica: true }} onChange={onChange} />);

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ valor: "1", descripcion: "M1" }), expect.anything()));
    expect(screen.getByText("M1")).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(document.querySelector("select")).toBeNull();
  });

  test("una sola pero el campo ya tiene otro valor: no lo sobrescribe y deja elegir", async () => {
    const onChange = vi.fn();
    render(<QAutocompletar nombre="u" label="Muelle" valor="9" descripcion="M9"
      obtenerOpciones={conOpciones(1)} precargar={{ umbral: 3, fijarUnica: true }} onChange={onChange} />);

    const select = await waitFor(() => {
      const s = document.querySelector("select");
      expect(s).not.toBeNull();
      return s!;
    });
    expect(select.value).toBe("9");
    expect([...select.options].map((o) => o.text)).toEqual(["--", "M9", "M1"]);
    expect(onChange).not.toHaveBeenCalled();
  });
});
