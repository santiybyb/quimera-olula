import { useStateValue } from "quimera";
import { API } from "quimera/lib";
import { useEffect } from "react";

// En los documentos nuevos la dirección (codDir) es obligatoria para poder guardar. Está
// en un desplegable: al elegir el cliente, si tiene una sola dirección (de envío) se pone sola; si tiene varias,
// se deja vacía para que el usuario elija.
// campoDomicilio: "domenvio" (pedidos, albaranes, presupuestos) o "domfacturacion" (facturas), como en Eneboo.
export function useDirClientePorDefecto(codCliente, accionBuffer, campoDomicilio = "domenvio") {
  const [, dispatch] = useStateValue();

  useEffect(() => {
    const ponDir = codDir => dispatch({ type: accionBuffer, payload: { field: "codDir", value: codDir } });
    if (!codCliente) {
      ponDir(null);
      return undefined;
    }
    let vigente = true;
    // Direcciones de envío (o de facturación, en facturas); si no tiene ninguna, todas.
    // El filtro va en la consulta: la API de dirclientes no devuelve los campos domenvio/domfacturacion.
    const pedir = (filtro, siguiente) =>
      API("dirclientes")
        .get()
        .select("id")
        .filter(filtro)
        .success(response => vigente && siguiente(response.data ?? []))
        .error(error => console.log("Error", error))
        .go();
    // Solo se pone sola si hay una. Con varias no se toca: la elige el usuario en el desplegable (o la que ya haya
    // puesto el servidor al cambiar el cliente, como en pedidos)
    const ponSiUna = direcciones => {
      if (direcciones.length === 1) {
        ponDir(direcciones[0].id);
      }
    };

    pedir({ and: [[campoDomicilio, "eq", true], ["codcliente", "eq", codCliente]] }, deEnvio => {
      if (deEnvio.length > 0) {
        ponSiUna(deEnvio);
        return;
      }
      pedir(["codcliente", "eq", codCliente], ponSiUna);
    });
    return () => {
      vigente = false;
    };
  }, [codCliente, accionBuffer, campoDomicilio, dispatch]);
}
