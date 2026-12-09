import { AccionesEnvioEmailMaestro, ContextoMaestroConEnvioEmail } from "./dominio.ts";

/**
 * Eventos y estados que añade el envío por correo a la máquina de un maestro:
 *
 *     const envioEmail = maquinaEnvioEmailMaestro(EnvioEmail);
 *     return {
 *         INICIAL: { …, ...envioEmail.INICIAL },
 *         …
 *         ENVIANDO_EMAIL: envioEmail.ENVIANDO_EMAIL,
 *         RESUMEN_ENVIO_EMAIL: envioEmail.RESUMEN_ENVIO_EMAIL,
 *     };
 *
 * Los eventos los emiten el listado (`seleccionados_cambiados`), el botón
 * "Enviar por email (N)" (`envio_email_solicitado`) y `EnvioEmailMaestro`.
 */
export const maquinaEnvioEmailMaestro = <E extends string, C extends ContextoMaestroConEnvioEmail<E>>(
    acciones: AccionesEnvioEmailMaestro<E, C>,
) => ({

    INICIAL: {

        seleccionados_cambiados: acciones.seleccionadosCambiados,

        envio_email_solicitado: acciones.iniciarEnvioEmail,
    },

    ENVIANDO_EMAIL: {

        correo_enviado: acciones.correoEnviado,

        correo_omitido: acciones.correoOmitido,

        correo_fallido: acciones.correoFallido,

        envio_email_cerrado: acciones.envioEmailCerrado,
    },

    RESUMEN_ENVIO_EMAIL: {

        resumen_envio_cerrado: acciones.resumenEnvioCerrado,
    },
});
