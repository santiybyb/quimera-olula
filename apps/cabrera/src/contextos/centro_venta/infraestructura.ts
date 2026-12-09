import { LegacyAPI, legacyUrl } from "@olula/lib/api/legacy_api.ts";

export type CentroVentaUsuario = {
  codcentro: string | null;
  descripcion: string | null;
  localizacion: string | null;
};

// Centro de venta del usuario conectado (ficha de usuario en Eneboo, P44): API fun_vbarba vb_centrosventa_api.centro_usuario.
// El centro va por usuario, no por equipo: la web no elige ni manda ningún centro.
export const getCentroVentaUsuario = async (): Promise<CentroVentaUsuario> =>
  LegacyAPI.get<CentroVentaUsuario>(
    legacyUrl("vb_centrosventa", { action: "centro_usuario", staticAction: true }),
    "Error al cargar el centro de venta del usuario",
  );
