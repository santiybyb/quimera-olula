import { ContextoEnvioEmailMaestro } from "#/comun/correo/documentos/diseño.ts";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.ts";
import { Albaran } from "../diseño.ts";

export type EstadoMaestroAlbaran =
    | 'INICIAL' | 'CREANDO'
    | 'ENVIANDO_EMAIL' | 'RESUMEN_ENVIO_EMAIL';

export type ContextoMaestroAlbaran = {
    estado: EstadoMaestroAlbaran;
    albaranes: ListaActivaEntidades<Albaran>;
} & ContextoEnvioEmailMaestro;
