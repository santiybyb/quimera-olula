import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Tenancy (namespace `tenancy`). */
export const { t: tTenancy, useT: useTTenancy } = registrarTraducciones("tenancy", { es, en });
