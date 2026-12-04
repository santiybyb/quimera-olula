import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Suscripción SaaS (namespace `saas_suscripcion`). */
export const { t: tSuscripcion, useT: useTSuscripcion } = registrarTraducciones("saas_suscripcion", { es, en });
