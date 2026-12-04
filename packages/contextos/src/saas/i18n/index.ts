import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto SaaS (namespace `saas`). */
export const { t: tSaas, useT: useTSaas } = registrarTraducciones("saas", { es, en });
