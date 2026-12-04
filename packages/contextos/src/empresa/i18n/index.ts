import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Empresa (namespace `empresa`). */
export const { t: tEmpresa, useT: useTEmpresa } = registrarTraducciones("empresa", { es, en });
