import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Fiscalidad (namespace `fiscal`). */
export const { t: tFiscal, useT: useTFiscal } = registrarTraducciones("fiscal", { es, en });
