import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.ts";
import { FormEtiquetaMigracion, OpcionesEtiquetaMigracion } from "./diseño.ts";

export const MAX_COPIAS = 500;
/** Longitud máxima del AI (10) de GS1. */
export const MAX_LOTE = 20;
/** Conjunto de caracteres 82 de GS1: sin espacios ni acentos. */
const CARACTERES_GS1 = /^[!"%&'()*+,\-./0-9:;<=>?A-Z_a-z]*$/;

export const formEtiquetaMigracionVacio = (): FormEtiquetaMigracion => ({
    articuloId: "",
    descripcion: "",
    lote: "",
    caducidad: "",
    cantidad: null,
    copias: 1,
});

/** `true` o el motivo por el que GS1 no admite el lote (vacío vale: stock general). */
export const validarLote = (lote: string): string | true => {
    const valor = lote.trim();
    if (valor.length > MAX_LOTE) return `El lote tiene ${valor.length} caracteres; GS1 admite ${MAX_LOTE}`;
    if (!CARACTERES_GS1.test(valor)) return "El lote lleva caracteres que GS1 no admite (espacios, acentos...)";
    return true;
};

export const metaEtiquetaMigracion: MetaModelo<FormEtiquetaMigracion> = {
    campos: {
        articuloId: {
            requerido: true,
            validacion: (m) => stringNoVacio(m.articuloId),
        },
        lote: {
            validacion: (m) => validarLote(m.lote),
        },
        caducidad: { tipo: "fecha" },
        cantidad: {
            tipo: "numero",
            requerido: true,
            validacion: (m) => (m.cantidad !== null && m.cantidad > 0) || "La cantidad tiene que ser mayor que cero",
        },
        copias: {
            tipo: "entero",
            requerido: true,
            validacion: (m) =>
                (m.copias !== null && m.copias >= 1 && m.copias <= MAX_COPIAS) || `Entre 1 y ${MAX_COPIAS} copias`,
        },
    },
};

export const opcionesDesdeForm = (form: FormEtiquetaMigracion): OpcionesEtiquetaMigracion => ({
    articuloId: form.articuloId,
    cantidad: form.cantidad ?? 0,
    lote: form.lote.trim() || null,
    caducidad: form.caducidad || null,
    copias: form.copias ?? 1,
});

export const queryEtiquetaMigracion = (opciones: OpcionesEtiquetaMigracion): string => {
    const parametros = new URLSearchParams({
        articulo_id: opciones.articuloId,
        cantidad: String(opciones.cantidad),
        copias: String(opciones.copias),
    });
    if (opciones.lote) parametros.set("lote", opciones.lote);
    if (opciones.caducidad) parametros.set("caducidad", opciones.caducidad);
    return parametros.toString();
};

export const nombreEtiquetaMigracion = (articuloId: string): string => `etiqueta-migracion-${articuloId}.pdf`;
