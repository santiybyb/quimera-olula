import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Registro SaaS (namespace `saas_registro`). */
export const { t: tRegistro, useT: useTRegistro } = registrarTraducciones("saas_registro", { es, en });
