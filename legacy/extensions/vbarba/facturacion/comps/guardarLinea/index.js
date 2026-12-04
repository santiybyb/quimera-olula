import { useEffect, useState } from "react";

// Guardar línea nueva una sola vez (pedido, presupuesto, albarán y factura). Un doble clic creaba la línea dos veces.
// El botón de guardar queda desactivado desde el clic hasta que llega la respuesta de la API (línea guardada o error).
// Cambio 01-12-2026. Antes se reactivaba a los 15 s; en Cash guardar una línea de factura tarda más (quita y vuelve a
// poner el cobro) y el segundo clic la creaba otra vez.

const contarRespuesta = {
  type: "setStateKey",
  plug: (_, state) => ({
    path: "respuestasGuardarLinea",
    value: (state.respuestasGuardarLinea ?? 0) + 1,
  }),
};

const mostrarError = {
  type: "showMessage",
  plug: ({ response }) => ({
    mensaje: response,
    tipoMensaje: "error",
  }),
};

// Añadir al bunch de la vista de línea nueva: cuenta las respuestas de la API al guardar la línea
export const respuestasGuardarLineaBunch = parent => ({
  onLineaSaved: [...(parent.onLineaSaved ?? []), contarRespuesta],
  onSaveLineaFailed: [...(parent.onSaveLineaFailed ?? [mostrarError]), contarRespuesta],
});

// [guardando, marcarGuardando]. marcarGuardando va en onClickCapture del botón. Se marca con setTimeout: si se
// desactiva en la captura del clic, React ya no ejecuta el onClick que guarda la línea
export const useGuardandoLinea = (respuestas, serial) => {
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    setGuardando(false);
  }, [respuestas, serial]);

  return [guardando, () => setTimeout(() => setGuardando(true), 0)];
};
