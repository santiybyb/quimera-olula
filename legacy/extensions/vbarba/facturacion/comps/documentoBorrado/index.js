// Cambio 01-12-2026. Aviso al borrar un documento desde la web (albarán, factura, pedido, presupuesto): antes se cerraba
// la ficha sin decir nada. Se engancha en onDelete{Modelo}Succeded del DetailBuffer (solo si el borrado ha ido bien)
export const documentoBorradoBunch = (parent, modelo, nombre, femenino = false) => {
  const evento = `onDelete${modelo.charAt(0).toUpperCase()}${modelo.slice(1)}Succeded`;

  return {
    [evento]: [
      ...(parent[evento] ?? []),
      {
        type: "showMessage",
        plug: (_, state) => ({
          mensaje: `${nombre} ${state[modelo]?.data?.codigo ?? ""} eliminad${femenino ? "a" : "o"}`.replace("  ", " "),
          tipoMensaje: "info",
        }),
      },
    ],
  };
};
