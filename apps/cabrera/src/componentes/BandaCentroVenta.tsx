import { AUTH_STORAGE_CHANGED_EVENT } from "@olula/lib/api/auth_storage_events.ts";
import { tokenAcceso } from "@olula/lib/api/token_acceso.ts";
import { useEffect, useState } from "react";
import { getCentroVentaUsuario } from "../contextos/centro_venta/infraestructura.ts";
import "./BandaCentroVenta.css";

// Franja "CENTRO DE VENTA ..." bajo la cabecera si el usuario conectado tiene un centro de venta (como en los maestros
// de Eneboo). El centro va por usuario (ficha de usuario), no por equipo. Se vuelve a pedir al cambiar la sesión.
// Usa el punto de extensión Componentes.banda_aviso de la plantilla (div.banda-aviso-app).
export const BandaCentroVenta = () => {
  const [centro, setCentro] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    const actualizar = () => {
      if (!tokenAcceso.obtener()) {
        setCentro(null);
        return;
      }
      getCentroVentaUsuario()
        .then((c) => vigente && setCentro(c.codcentro || null))
        .catch(() => vigente && setCentro(null));
    };
    actualizar();
    window.addEventListener(AUTH_STORAGE_CHANGED_EVENT, actualizar);
    return () => {
      vigente = false;
      window.removeEventListener(AUTH_STORAGE_CHANGED_EVENT, actualizar);
    };
  }, []);

  if (!centro) return null;

  return (
    <div className="banda-aviso-app banda-centro-venta" role="status">
      CENTRO DE VENTA {centro}
    </div>
  );
};
