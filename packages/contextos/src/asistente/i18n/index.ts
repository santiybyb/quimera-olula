import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Asistente (namespace `asistente`). */
export const { t: tAsistente, useT: useTAsistente } = registrarTraducciones("asistente", { es, en });
