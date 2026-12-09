import { ContextoEnvioEmailMaestro } from "#/comun/correo/documentos/diseño.ts";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.ts";
import { Factura } from "../diseño.ts";

export type EstadoMaestroFactura =
    | 'INICIAL' | 'CREANDO' | 'CARGANDO_FICHERO'
    | 'ENVIANDO_EMAIL' | 'RESUMEN_ENVIO_EMAIL';

export type ContextoMaestroFactura = {
    estado: EstadoMaestroFactura;
    facturas: ListaActivaEntidades<Factura>;
} & ContextoEnvioEmailMaestro;
