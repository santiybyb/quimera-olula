import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto TPV (namespace `tpv`). */
export const { t: tTpv, useT: useTTpv } = registrarTraducciones("tpv", { es, en });
