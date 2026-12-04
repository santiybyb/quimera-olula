import type { JSONContent } from "@olula/componentes/moleculas/qeditor_enriquecido.tsx";
import { localeActual } from "@olula/lib/i18n/i18n.ts";
import { tComun } from "../i18n/index.ts";
import { CampoDirecciones, Correo, CorreoInicial, ErroresCorreo, RemitenteCorreo } from "./diseño.ts";

/** Separadores admitidos entre direcciones: coma, punto y coma y espacios (incluidos saltos de línea). */
const SEPARADORES = /[,;\s]+/;

/**
 * Formato mínimo de una dirección: algo@dominio.tld, sin espacios ni los
 * caracteres que separan o delimitan direcciones. La validación de verdad la
 * hace el servidor SMTP; esto solo evita erratas evidentes.
 */
const FORMATO_DIRECCION = /^[^\s@,;<>()"]+@[^\s@,;<>()".]+(\.[^\s@,;<>()".]+)+$/;

/** Las direcciones de un texto libre, en orden y sin vacíos. */
export const separarDirecciones = (texto: string): string[] =>
    texto.split(SEPARADORES).map((direccion) => direccion.trim()).filter(Boolean);

/** El texto de un campo de direcciones normalizado: "a@b.es, c@d.es". */
export const normalizarDirecciones = (texto: string): string =>
    separarDirecciones(texto).join(", ");

export const esDireccionValida = (direccion: string): boolean =>
    FORMATO_DIRECCION.test(direccion);

/** Las direcciones de un texto que no tienen formato válido. */
export const direccionesNoValidas = (texto: string): string[] =>
    separarDirecciones(texto).filter((direccion) => !esDireccionValida(direccion));

const errorDirecciones = (texto: string, requerido: boolean): string | null => {
    if (requerido && separarDirecciones(texto).length === 0) {
        return tComun("correo.errorParaObligatorio");
    }
    const malas = direccionesNoValidas(texto);
    if (malas.length === 0) return null;
    return tComun(
        malas.length === 1 ? "correo.errorDireccionNoValida" : "correo.errorDireccionesNoValidas",
        { direcciones: malas.join(", ") },
    );
};

/** Errores de los campos de direcciones: "Para" es obligatorio; CC y CCO, no. */
export const validarCorreo = (correo: Pick<Correo, CampoDirecciones>): ErroresCorreo => {
    const errores: ErroresCorreo = {};
    const campos: [CampoDirecciones, boolean][] = [["para", true], ["cc", false], ["cco", false]];
    campos.forEach(([campo, requerido]) => {
        const error = errorDirecciones(correo[campo], requerido);
        if (error) errores[campo] = error;
    });
    return errores;
};

export const correoValido = (correo: Pick<Correo, CampoDirecciones>): boolean =>
    Object.keys(validarCorreo(correo)).length === 0;

export const escaparHtml = (texto: string): string =>
    texto
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const lineas = (texto: string): string[] => texto.replace(/\r\n?/g, "\n").split("\n");

/** Documento del editor enriquecido a partir de texto plano: un párrafo por línea. */
export const documentoDesdeTexto = (texto: string): JSONContent => ({
    type: "doc",
    content: lineas(texto).map((linea) =>
        linea
            ? { type: "paragraph", content: [{ type: "text", text: linea }] }
            : { type: "paragraph" }
    ),
});

/** El mismo texto plano en HTML (como lo daría el editor): un `<p>` por línea, escapado. */
export const htmlDesdeTexto = (texto: string): string =>
    lineas(texto).map((linea) => `<p>${escaparHtml(linea)}</p>`).join("");

/** El correo con el que se abre el modal: lo que venga en `inicial` y la firma incluida. */
export const correoDesdeInicial = (inicial: CorreoInicial = {}): Correo => ({
    para: inicial.para ?? "",
    cc: inicial.cc ?? "",
    cco: inicial.cco ?? "",
    asunto: inicial.asunto ?? "",
    cuerpoHtml: htmlDesdeTexto(inicial.cuerpo ?? ""),
    incluirFirma: true,
    adjuntos: inicial.adjuntos ?? [],
});

/**
 * El correo listo para mandar: direcciones normalizadas y la firma solo si el
 * usuario la tiene y ha dejado marcada la casilla.
 */
export const correoParaEnviar = (correo: Correo, remitente: RemitenteCorreo | null): Correo => ({
    ...correo,
    para: normalizarDirecciones(correo.para),
    cc: normalizarDirecciones(correo.cc),
    cco: normalizarDirecciones(correo.cco),
    incluirFirma: correo.incluirFirma && !!remitente?.firma?.trim(),
});

/** ¿Se puede pulsar Enviar? Hace falta el remitente configurado y no estar ya enviando. */
export const puedeEnviar = (remitente: RemitenteCorreo | null, enviando: boolean): boolean =>
    !!remitente?.configurado && !enviando;

const claveAdjunto = (fichero: File) => `${fichero.name}|${fichero.size}|${fichero.lastModified}`;

/** Añade ficheros a los adjuntos, sin repetir los que ya estén (mismo nombre, tamaño y fecha). */
export const anadirAdjuntos = (actuales: File[], nuevos: Iterable<File>): File[] => {
    const claves = new Set(actuales.map(claveAdjunto));
    const resultado = [...actuales];
    for (const fichero of nuevos) {
        const clave = claveAdjunto(fichero);
        if (claves.has(clave)) continue;
        claves.add(clave);
        resultado.push(fichero);
    }
    return resultado;
};

export const quitarAdjunto = (actuales: File[], indice: number): File[] =>
    actuales.filter((_, i) => i !== indice);

/** Tamaño de un fichero para la lista de adjuntos: "512 B", "12 KB", "3,4 MB" (decimales según el idioma). */
export const tamanoLegible = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    const megas = bytes / (1024 * 1024);
    const formato = new Intl.NumberFormat(localeActual(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return `${formato.format(megas)} MB`;
};

/** Total de los adjuntos, para mostrarlo junto a la lista. */
export const tamanoTotal = (adjuntos: File[]): number =>
    adjuntos.reduce((total, fichero) => total + fichero.size, 0);
