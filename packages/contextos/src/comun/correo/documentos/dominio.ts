import { CorreoInicial } from "#/comun/correo/diseño.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { tComun } from "../../i18n/index.ts";
import {
    DatosEnvioMailDocumento,
    DocumentoAEnviar,
    DocumentoCorreo,
    EnvioDocumentos,
    GrupoEnvioDocumentos,
    ParteDocumento,
    PlantillaCorreoDocumento,
    ResultadoEnvioGrupo,
    TipoDocumentoCorreo,
} from "./diseño.ts";

/** Un documento tal como se lista en el cuerpo del correo. */
export type DocumentoEnvioMail = Pick<DatosEnvioMailDocumento, "codigo" | "fecha">;

/** Nombre del PDF adjunto, como en Eneboo (`construirNombrePdf`): "<prefijo><codigo>.pdf". */
export const nombrePdfDocumento = (prefijo: string, codigo: string): string => `${prefijo}${codigo}.pdf`;

/** El PDF del documento como fichero adjunto. */
export const pdfDocumento = (blob: Blob, prefijo: string, codigo: string): File =>
    new File([blob], nombrePdfDocumento(prefijo, codigo), { type: "application/pdf" });

/** "Factura F001" para uno; "Facturas F001, F002" para varios. */
export const asuntoEnvioDocumentos = (tipo: TipoDocumentoCorreo, documentos: DocumentoEnvioMail[]): string =>
    documentos.length === 1
        ? tComun(`correoDocumentos.${tipo}.asunto`, { codigo: documentos[0].codigo })
        : tComun(`correoDocumentos.${tipo}.asuntoVarios`, {
            codigos: documentos.map((d) => d.codigo).join(", "),
        });

/**
 * Cuerpo en texto plano (el modal de correo hace un párrafo por línea): el
 * saludo al cliente/proveedor y una línea por documento con su código y fecha.
 */
export const cuerpoEnvioDocumentos = (
    tipo: TipoDocumentoCorreo,
    nombre: string,
    documentos: DocumentoEnvioMail[],
): string =>
    [
        tComun(`correoDocumentos.${tipo}.saludo`, { nombre }),
        "",
        ...documentos.map((d) =>
            tComun("correoDocumentos.lineaDocumento", {
                codigo: d.codigo,
                fecha: formatearFechaString(d.fecha),
            })
        ),
    ].join("\n");

/** Valores de los alias de una plantilla de email (Eneboo `sustituirAlias`). */
export interface ValoresAliasPlantilla {
    codigo: string;
    /** Nombre del cliente o del proveedor. */
    cliente: string;
    /** Ya formateada (dd/mm/aaaa) o "". */
    fecha: string;
    contacto: string;
}

/** Sustituye todas las apariciones de %CODIGO%, %CLIENTE%, %FECHA% y %CONTACTO%. */
export const sustituirAliasPlantilla = (texto: string, valores: ValoresAliasPlantilla): string =>
    [
        ["%CODIGO%", valores.codigo],
        ["%CLIENTE%", valores.cliente],
        ["%FECHA%", valores.fecha],
        ["%CONTACTO%", valores.contacto],
    ].reduce((resultado, [alias, valor]) => resultado.split(alias).join(valor), texto);

export interface AsuntoCuerpoCorreo {
    asunto: string;
    cuerpo: string;
}

const lineasTexto = (texto: string): string[] => texto.split(/\r\n?|\n/);

/** Asunto y cuerpo de un documento con su plantilla (p. ej. «Facturas cliente»). */
export const correoConPlantilla = (
    plantilla: PlantillaCorreoDocumento,
    documento: DocumentoEnvioMail,
    nombre: string,
    contacto: string,
): AsuntoCuerpoCorreo => {
    const valores = { codigo: documento.codigo, cliente: nombre, fecha: formatearFechaString(documento.fecha), contacto };
    return {
        asunto: sustituirAliasPlantilla(plantilla.asunto, valores),
        cuerpo: lineasTexto(sustituirAliasPlantilla(plantilla.cuerpo, valores)).join("\n"),
    };
};

/**
 * Asunto y cuerpo de varios documentos con la plantilla de varios (p. ej.
 * «Varias facturas cliente», Eneboo `masterfacturascli.qs`):
 *   - Asunto: %CODIGO% es la lista de códigos separados por ", " y %FECHA% queda vacío.
 *   - Cuerpo: cada línea con %CODIGO% o %FECHA% se repite una vez por documento, con su
 *     código y fecha; el resto de líneas se sustituyen una vez, con %CODIGO% y %FECHA% vacíos.
 */
export const correoConPlantillaVarios = (
    plantilla: PlantillaCorreoDocumento,
    documentos: DocumentoEnvioMail[],
    nombre: string,
    contacto: string,
): AsuntoCuerpoCorreo => {
    const sinDocumento = { codigo: "", cliente: nombre, fecha: "", contacto };
    const asunto = sustituirAliasPlantilla(plantilla.asunto, {
        ...sinDocumento,
        codigo: documentos.map((d) => d.codigo).join(", "),
    });
    const cuerpo = lineasTexto(plantilla.cuerpo).flatMap((linea) =>
        linea.includes("%CODIGO%") || linea.includes("%FECHA%")
            ? documentos.map((d) => sustituirAliasPlantilla(linea, {
                ...sinDocumento,
                codigo: d.codigo,
                fecha: formatearFechaString(d.fecha),
            }))
            : [sustituirAliasPlantilla(linea, sinDocumento)]
    ).join("\n");
    return { asunto, cuerpo };
};

/**
 * Asunto y cuerpo del correo de uno o varios documentos del mismo cliente/proveedor:
 * con uno, su plantilla; con varios, la de varios (sin caer en la de uno). Sin
 * plantilla, los textos por defecto del tipo de documento.
 */
export const asuntoCuerpoEnvioDocumentos = (
    tipo: TipoDocumentoCorreo,
    datos: DatosEnvioMailDocumento[],
): AsuntoCuerpoCorreo => {
    const nombre = datos.find((d) => d.nombre)?.nombre ?? "";
    const contacto = datos.find((d) => d.contacto)?.contacto ?? "";
    const plantilla = datos.length === 1
        ? datos[0].plantilla
        : datos.find((d) => d.plantillaVarias)?.plantillaVarias ?? null;
    if (plantilla) {
        return datos.length === 1
            ? correoConPlantilla(plantilla, datos[0], nombre, contacto)
            : correoConPlantillaVarios(plantilla, datos, nombre, contacto);
    }
    return {
        asunto: asuntoEnvioDocumentos(tipo, datos),
        cuerpo: cuerpoEnvioDocumentos(tipo, nombre, datos),
    };
};

/** Lo que se descarga de cada documento para preparar su correo. */
export interface DocumentoParaCorreo {
    datos: DatosEnvioMailDocumento;
    pdf: Blob;
}

/**
 * Valores con los que se abre el modal para enviar en un único correo uno o
 * varios documentos de un mismo cliente/proveedor: todos comparten destinatario,
 * nombre y contacto, así que se toma el primero que venga relleno. Asunto y
 * cuerpo salen de la plantilla de email si la hay (ver asuntoCuerpoEnvioDocumentos).
 */
export const correoInicialDocumentos = (
    documento: Pick<DocumentoCorreo, "tipo" | "prefijoPdf">,
    cargados: DocumentoParaCorreo[],
): CorreoInicial => {
    const datos = cargados.map((c) => c.datos);
    return {
        para: datos.find((d) => d.para)?.para ?? "",
        ...asuntoCuerpoEnvioDocumentos(documento.tipo, datos),
        adjuntos: cargados.map((c) => pdfDocumento(c.pdf, documento.prefijoPdf, c.datos.codigo)),
    };
};

/**
 * Clave del cliente/proveedor de un documento. Los de uno registrado se agrupan
 * por su id (aunque el nombre guardado en el documento difiera); los de uno sin
 * registrar, por nombre e id fiscal.
 */
const claveParte = (parte: ParteDocumento): string =>
    parte.id
        ? `id:${parte.id}`
        : `sin_id:${parte.nombre}|${parte.idFiscal}`;

/**
 * Agrupa por cliente/proveedor los documentos elegidos, en el orden en que se
 * eligieron: un grupo (un correo) por cada uno. El nombre del grupo es el de su
 * primer documento.
 */
export const agruparDocumentosPorParte = <T extends DocumentoAEnviar>(
    ids: string[],
    documentos: T[],
    parteDe: (documento: T) => ParteDocumento,
): GrupoEnvioDocumentos[] => {
    const grupos = new Map<string, GrupoEnvioDocumentos>();
    ids.forEach((id) => {
        const documento = documentos.find((d) => d.id === id);
        if (!documento) return;
        const parte = parteDe(documento);
        const clave = claveParte(parte);
        const grupo = grupos.get(clave) ?? { clave, nombre: parte.nombre, documentos: [] };
        grupos.set(clave, {
            ...grupo,
            documentos: [...grupo.documentos, { id: documento.id, codigo: documento.codigo }],
        });
    });
    return [...grupos.values()];
};

export const iniciarEnvioDocumentos = (grupos: GrupoEnvioDocumentos[]): EnvioDocumentos => ({
    grupos,
    resultados: grupos.map(() => "pendiente"),
    indice: 0,
});

/** El grupo cuyo correo toca preparar; null si ya no queda ninguno. */
export const grupoActual = (envio: EnvioDocumentos): GrupoEnvioDocumentos | null =>
    envio.grupos[envio.indice] ?? null;

export const envioMultiple = (envio: EnvioDocumentos): boolean => envio.grupos.length > 1;

/** Anota cómo ha acabado el correo del grupo actual, sin pasar al siguiente. */
export const anotarResultado = (envio: EnvioDocumentos, resultado: ResultadoEnvioGrupo): EnvioDocumentos => ({
    ...envio,
    resultados: envio.resultados.map((r, i) => (i === envio.indice ? resultado : r)),
});

/** Anota el resultado del grupo actual y pasa al siguiente. */
export const resolverGrupoActual = (envio: EnvioDocumentos, resultado: ResultadoEnvioGrupo): EnvioDocumentos => ({
    ...anotarResultado(envio, resultado),
    indice: envio.indice + 1,
});

export const envioTerminado = (envio: EnvioDocumentos): boolean => envio.indice >= envio.grupos.length;

export const algunoEnviado = (envio: EnvioDocumentos): boolean => envio.resultados.includes("enviado");

export interface ResumenEnvioDocumentos {
    enviados: GrupoEnvioDocumentos[];
    omitidos: GrupoEnvioDocumentos[];
    fallidos: GrupoEnvioDocumentos[];
    /** Los que quedaron sin enviar al cancelar el resto. */
    pendientes: GrupoEnvioDocumentos[];
}

export const resumenEnvioDocumentos = (envio: EnvioDocumentos): ResumenEnvioDocumentos => {
    const con = (resultado: ResultadoEnvioGrupo) =>
        envio.grupos.filter((_, i) => envio.resultados[i] === resultado);
    return {
        enviados: con("enviado"),
        omitidos: con("omitido"),
        fallidos: con("fallido"),
        pendientes: con("pendiente"),
    };
};
