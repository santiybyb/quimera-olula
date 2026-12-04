import { ContextoEnvioEmailMaestro } from "#/comun/correo/documentos/diseño.ts";
import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.ts";
import { AlbaranCreado } from "../../albaran/diseño.ts";
import { Pedido } from "../diseño.ts";

export type EstadoMaestroPedido =
    | 'INICIAL'
    | 'CREANDO'
    | 'ALBARANANDO'
    | 'ALBARAN_CREADO'
    | 'ENVIANDO_EMAIL'
    | 'RESUMEN_ENVIO_EMAIL';

export type AlbaranGenerado = AlbaranCreado & {
    etiqueta: string;
};

export type ResultadoAlbaranar = {
    creados: AlbaranGenerado[];
    fallidos: string[];
};

export type ContextoMaestroPedido = {
    estado: EstadoMaestroPedido;
    pedidos: ListaActivaEntidades<Pedido>;
    resultado: ResultadoAlbaranar | null;
} & ContextoEnvioEmailMaestro;
