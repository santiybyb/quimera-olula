import { render, screen } from "@testing-library/react";
import { useEffect, useRef } from "react";
import { describe, expect, test, vi } from "vitest";
import { QModal } from "./qmodal.tsx";

// Como el navegador: `showModal()` lleva el foco al primer elemento enfocable (la X de cerrar).
const conShowModalQueEnfocaLaX = () => {
  vi.spyOn(HTMLDialogElement.prototype, "showModal").mockImplementation(function (this: HTMLDialogElement) {
    this.querySelector<HTMLElement>("button")?.focus();
  });
};

const CampoConFocoPedido = () => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.dataset.autofocus = "";
      ref.current.focus();
    }
  }, []);
  return <input aria-label="código" ref={ref} />;
};

describe("[qmodal-foco] el cursor en el campo al abrirse", () => {
  test("un diálogo que pide un solo dato pone el cursor en él", () => {
    conShowModalQueEnfocaLaX();
    render(<QModal nombre="m" titulo="Cantidad" abierto={true}><input aria-label="cantidad" /></QModal>);

    expect(screen.getByLabelText("cantidad")).toHaveFocus();
  });

  test("devuelve el foco al campo que lo pidió al montarse, aunque haya más", () => {
    conShowModalQueEnfocaLaX();
    render(
      <QModal nombre="m" titulo="Leer" abierto={true}>
        <input aria-label="otro" />
        <CampoConFocoPedido />
      </QModal>
    );

    expect(screen.getByLabelText("código")).toHaveFocus();
  });

  test("con varios campos y ninguno marcado, no elige", () => {
    conShowModalQueEnfocaLaX();
    render(
      <QModal nombre="m" titulo="Datos" abierto={true}>
        <input aria-label="uno" />
        <input aria-label="dos" />
      </QModal>
    );

    expect(screen.getByLabelText("uno")).not.toHaveFocus();
    expect(screen.getByLabelText("dos")).not.toHaveFocus();
  });
});

describe("[qmodal-sin-clickaway] pulsar fuera no cierra", () => {
  test("un clic en el fondo del diálogo no lo cierra", () => {
    conShowModalQueEnfocaLaX();
    const close = vi.spyOn(HTMLDialogElement.prototype, "close");
    const onCerrar = vi.fn();
    const { container } = render(
      <QModal nombre="m" abierto onCerrar={onCerrar}><p>contenido</p></QModal>,
    );
    container.querySelector("dialog")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(close).not.toHaveBeenCalled();
    expect(onCerrar).not.toHaveBeenCalled();
  });
});
