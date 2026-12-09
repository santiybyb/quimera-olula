/** Tipos de documento que se envían por correo a los contactos de la agenda (remitenteclicon.tipo). */
export type TipoDocumentoEnvio = "presupuestoscli" | "pedidoscli" | "albaranescli" | "facturascli";

/** Códigos de los contactos de la agenda que reciben cada tipo de documento. */
export type RemitentesCliente = Record<TipoDocumentoEnvio, string[]>;
