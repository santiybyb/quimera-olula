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
export const validarLote = (lote: string | null): string | true => {
    const valor = (lote ?? "").trim();
    if (valor.length > MAX_LOTE) return `El lote tiene ${valor.length} caracteres; GS1 admite ${MAX_LOTE}`;
    if (!CARACTERES_GS1.test(valor)) return "El lote lleva caracteres que GS1 no admite (espacios, acentos...)";
    return true;
};

export const metaEtiquetaMigracion: MetaModelo<FormEtiquetaMigracion> = {
    campos: {
        articuloId: {
            requerido: true,
            validacion: (m) => stringNoVacio(m.articuloId ?? ""),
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

/**
 * La caducidad en `AAAA-MM-DD`, o null. El campo `tipo: "fecha"` del formulario guarda un `Date`
 * aunque el modelo lo declare `string`: se toma su día local, no el UTC, para no adelantarlo.
 */
export const caducidadIso = (valor: unknown): string | null => {
    if (!valor) return null;
    if (valor instanceof Date) {
        if (isNaN(valor.getTime())) return null;
        const dosCifras = (n: number) => String(n).padStart(2, "0");
        return `${valor.getFullYear()}-${dosCifras(valor.getMonth() + 1)}-${dosCifras(valor.getDate())}`;
    }
    return String(valor).slice(0, 10);
};

export const opcionesDesdeForm = (form: FormEtiquetaMigracion): OpcionesEtiquetaMigracion => ({
    articuloId: form.articuloId ?? "",
    cantidad: form.cantidad ?? 0,
    lote: (form.lote ?? "").trim() || null,
    caducidad: caducidadIso(form.caducidad),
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

/** Lo que se dice tras imprimir: la caja reservada, o la primera y la última. */
export const avisoImpresion = (cajas: string[], impresora: string): string =>
    cajas.length === 1
        ? `Enviada a ${impresora} la etiqueta de la caja ${cajas[0]}.`
        : `Enviadas a ${impresora} ${cajas.length} etiquetas: cajas ${cajas[0]} a ${cajas[cajas.length - 1]}.`;
