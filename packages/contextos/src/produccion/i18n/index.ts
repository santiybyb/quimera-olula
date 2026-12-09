import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Producción (namespace `produccion`). */
export const { t: tProduccion, useT: useTProduccion } = registrarTraducciones("produccion", { es, en });
