import { Contexto, ProcesarContexto } from "@olula/lib/diseño.ts";
import { ContextoEnvioEmailMaestro, DocumentoAEnviar, EnvioDocumentos, EstadoEnvioEmailMaestro, ParteDocumento } from "../diseño.ts";
import {
    agruparDocumentosPorParte,
    algunoEnviado,
    anotarResultado,
    envioMultiple,
    envioTerminado,
    iniciarEnvioDocumentos,
    resolverGrupoActual,
} from "../dominio.ts";

/** Contexto de un maestro con envío por correo de los documentos seleccionados. */
export type ContextoMaestroConEnvioEmail<E extends string> = Contexto<E> & ContextoEnvioEmailMaestro;

export interface AccionesEnvioEmailMaestro<E extends string, C extends ContextoMaestroConEnvioEmail<E>> {
    seleccionadosCambiados: ProcesarContexto<E, C>;
    iniciarEnvioEmail: ProcesarContexto<E, C>;
    correoEnviado: ProcesarContexto<E, C>;
    correoOmitido: ProcesarContexto<E, C>;
    correoFallido: ProcesarContexto<E, C>;
    envioEmailCerrado: ProcesarContexto<E, C>;
    resumenEnvioCerrado: ProcesarContexto<E, C>;
}

/**
 * Procesadores del envío por correo desde un maestro con multiselección: un
 * correo por cliente/proveedor con los documentos seleccionados.
 *
 * El estado del maestro (`E`) debe incluir 'INICIAL', 'ENVIANDO_EMAIL' y
 * 'RESUMEN_ENVIO_EMAIL', y su contexto `seleccionados` y `envio`
 * (ver `maquinaEnvioEmailMaestro`).
 *
 * @param documentosDe los documentos cargados en el listado del maestro.
 * @param parteDe cliente/proveedor de un documento, para agruparlos.
 */
export const accionesEnvioEmailMaestro = <
    E extends string,
    C extends ContextoMaestroConEnvioEmail<E>,
    T extends DocumentoAEnviar,
>(
    documentosDe: (contexto: C) => T[],
    parteDe: (documento: T) => ParteDocumento,
): AccionesEnvioEmailMaestro<E, C> => {

    const conEstado = (contexto: C, estado: EstadoEnvioEmailMaestro, cambios: Partial<ContextoEnvioEmailMaestro>): C => ({
        ...contexto,
        ...cambios,
        estado: estado as E,
    });

    /**
     * Cierra el envío. Con varios destinatarios se muestra el resumen; con uno se
     * vuelve directamente. Si se ha enviado algo se vacía la selección (como tras
     * agrupar o remesar recibos); si no, se conserva para poder reintentar.
     */
    const terminarEnvio = (contexto: C, envio: EnvioDocumentos): C => {
        const seleccionados = algunoEnviado(envio) ? [] : contexto.seleccionados;
        return envioMultiple(envio)
            ? conEstado(contexto, "RESUMEN_ENVIO_EMAIL", { envio, seleccionados })
            : conEstado(contexto, "INICIAL", { envio: null, seleccionados });
    };

    const siguienteOTerminar = (contexto: C, envio: EnvioDocumentos): C =>
        envioTerminado(envio) ? terminarEnvio(contexto, envio) : { ...contexto, envio };

    /** Resuelve el grupo actual y pasa al siguiente (o termina). */
    const resolver = (resultado: "omitido" | "fallido"): ProcesarContexto<E, C> => async (contexto) => {
        const envio = contexto.envio;
        if (!envio) return conEstado(contexto, "INICIAL", {});
        return siguienteOTerminar(contexto, resolverGrupoActual(envio, resultado));
    };

    return {
        seleccionadosCambiados: async (contexto, payload) => ({
            ...contexto,
            seleccionados: payload as string[],
        }),

        /** Prepara un correo por cliente/proveedor con los documentos seleccionados. */
        iniciarEnvioEmail: async (contexto) => {
            const grupos = agruparDocumentosPorParte(contexto.seleccionados, documentosDe(contexto), parteDe);
            if (grupos.length === 0) return contexto;
            return conEstado(contexto, "ENVIANDO_EMAIL", { envio: iniciarEnvioDocumentos(grupos) });
        },

        /**
         * El servidor ha aceptado el correo actual. Con varios destinatarios se
         * pasa al siguiente (o al resumen tras el último); con uno solo, el modal
         * se queda abierto mostrando el aviso de enviado hasta que se cierre.
         */
        correoEnviado: async (contexto) => {
            const envio = contexto.envio;
            if (!envio) return contexto;
            return envioMultiple(envio)
                ? siguienteOTerminar(contexto, resolverGrupoActual(envio, "enviado"))
                : { ...contexto, envio: anotarResultado(envio, "enviado") };
        },

        correoOmitido: resolver("omitido"),

        /** No se han podido cargar los datos o los PDFs (el error ya se ha mostrado). */
        correoFallido: resolver("fallido"),

        /** Se cierra el modal: los que falten quedan sin enviar. */
        envioEmailCerrado: async (contexto) => {
            const envio = contexto.envio;
            if (!envio) return conEstado(contexto, "INICIAL", {});
            return terminarEnvio(contexto, envio);
        },

        resumenEnvioCerrado: async (contexto) => conEstado(contexto, "INICIAL", { envio: null }),
    };
};
