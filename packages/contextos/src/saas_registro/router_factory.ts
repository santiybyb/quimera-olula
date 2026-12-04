import { redirect } from "react-router";
import { RUTA_LANDING, RUTA_LANDING_ANTIGUA } from "./landing/dominio.ts";
import { Registro } from "./registro/Registro.tsx";
import { VerificarRegistro } from "./verificar/VerificarRegistro.tsx";

/**
 * Rutas públicas del registro. No van dentro del layout autenticado: la app las monta como rutas
 * de primer nivel (ver apps/olula_saas/src/main.tsx). La landing no está aquí: se sirve en la
 * raíz cuando no hay sesión.
 */
export const rutasRegistroSaas = [
    { path: RUTA_LANDING_ANTIGUA, loader: () => redirect(RUTA_LANDING) },
    { path: "/registro", Component: Registro },
    { path: "/registro/verificar", Component: VerificarRegistro },
];

export const RUTAS_PUBLICAS_REGISTRO = [RUTA_LANDING_ANTIGUA, "/registro", "/registro/verificar"];
