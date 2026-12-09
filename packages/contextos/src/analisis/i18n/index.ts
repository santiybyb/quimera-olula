import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Análisis (namespace `analisis`). */
export const { t: tAnalisis, useT: useTAnalisis } = registrarTraducciones("analisis", { es, en });
