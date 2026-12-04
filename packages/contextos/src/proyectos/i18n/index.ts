import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Proyectos (namespace `proyectos`). */
export const { t: tProyectos, useT: useTProyectos } = registrarTraducciones("proyectos", { es, en });
