import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto RRHH (registro de jornada, común a RRHH y al área del empleado) (namespace `rrhh`). */
export const { t: tRrhh, useT: useTRrhh } = registrarTraducciones("rrhh", { es, en });
