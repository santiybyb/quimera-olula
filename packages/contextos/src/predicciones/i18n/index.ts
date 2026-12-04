import { registrarTraducciones } from "@olula/lib/i18n/i18n.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";

/** Textos del contexto Predicciones (namespace `predicciones`). */
export const { t: tPredicciones, useT: useTPredicciones } = registrarTraducciones("predicciones", { es, en });
