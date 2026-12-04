/**
 * Envío por correo de documentos de venta y compra (presupuestos, pedidos,
 * albaranes y facturas): uno desde su detalle o varios desde el maestro con
 * multiselección, un correo por cliente/proveedor con un PDF por documento.
 *
 * Cada documento se configura con un `DocumentoCorreo` (textos, prefijo del PDF
 * y de dónde salen sus datos y su PDF); el resto es común.
 */

/** Tipo de documento: elige sus textos (`comun` → `correoDocumentos.<tipo>`). */
export type TipoDocumentoCorreo = "presupuesto" | "pedido" | "albaran" | "factura";

/** Asunto y cuerpo (texto plano) de una plantilla de email, con sus alias sin sustituir. */
export interface PlantillaCorreoDocumento {
    asunto: string;
    cuerpo: string;
}

/** Lo que devuelve el servidor (`GET …/<id>/envio_mail`) para preparar el correo de un documento. */
export interface DatosEnvioMailDocumento {
    para: string;
    codigo: string;
    /** Fecha del documento, "YYYY-MM-DD". */
    fecha: string;
    /** Nombre del cliente o del proveedor (alias %CLIENTE%). */
    nombre: string;
    /** Nombre del contacto del destinatario (alias %CONTACTO%); "" si no hay. */
    contacto: string;
    /** Plantilla de email del documento (p. ej. «Facturas cliente»), si la hay. */
    plantilla: PlantillaCorreoDocumento | null;
    /** Plantilla para varios documentos en un correo (p. ej. «Varias facturas cliente»), si la hay. */
    plantillaVarias: PlantillaCorreoDocumento | null;
}

/** Configuración del envío por correo de un tipo de documento. */
export interface DocumentoCorreo {
    tipo: TipoDocumentoCorreo;
    /** Prefijo del nombre del PDF adjunto, como en Eneboo: "F_" → "F_<codigo>.pdf". */
    prefijoPdf: string;
    getDatosEnvioMail: (id: string) => Promise<DatosEnvioMailDocumento>;
    getReport: (id: string) => Promise<Blob>;
}

/** Un documento que se va a enviar: lo que hace falta para pedir sus datos y su PDF. */
export interface DocumentoAEnviar {
    id: string;
    codigo: string;
}

/** Cliente o proveedor de un documento, para agrupar los elegidos en el maestro. */
export interface ParteDocumento {
    /** Id del cliente/proveedor registrado; null si no lo es. */
    id: string | null;
    nombre: string;
    idFiscal: string;
}

/** Los documentos seleccionados de un mismo cliente/proveedor: van juntos en un único correo. */
export interface GrupoEnvioDocumentos {
    clave: string;
    nombre: string;
    documentos: DocumentoAEnviar[];
}

export type ResultadoEnvioGrupo = 'pendiente' | 'enviado' | 'omitido' | 'fallido';

/**
 * Envío por correo de varios documentos desde el maestro: un correo por
 * cliente/proveedor, uno detrás de otro. `indice` es el grupo cuyo correo se está preparando.
 */
export interface EnvioDocumentos {
    grupos: GrupoEnvioDocumentos[];
    resultados: ResultadoEnvioGrupo[];
    indice: number;
}

/** Estados que añade el envío por correo a la máquina de un maestro. */
export type EstadoEnvioEmailMaestro = 'INICIAL' | 'ENVIANDO_EMAIL' | 'RESUMEN_ENVIO_EMAIL';

/** Lo que añade el envío por correo al contexto de un maestro (type, no interface: los contextos son Record). */
export type ContextoEnvioEmailMaestro = {
    /** Ids marcados en el modo multiselección del listado. */
    seleccionados: string[];
    /** Envío por correo en curso (ENVIANDO_EMAIL y RESUMEN_ENVIO_EMAIL). */
    envio: EnvioDocumentos | null;
};
