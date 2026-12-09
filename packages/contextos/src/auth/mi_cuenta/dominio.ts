import { IDIOMA_DEFECTO, IDIOMAS, idiomaDesde as idiomaDesdeLib } from "@olula/lib/i18n/i18n.ts";
import { tAuth } from "../i18n/index.ts";
import { EnvioMail, Idioma, ProtocoloEnvioMail, TipoAutenticacionEnvioMail } from "./diseño.ts";

export const idiomaPorDefecto: Idioma = IDIOMA_DEFECTO;

/** Opciones del combo de idioma, con sus nombres en el idioma activo. */
export const opcionesIdioma = (): { valor: Idioma; descripcion: string }[] =>
    IDIOMAS.map((valor) => ({ valor, descripcion: tAuth(`miCuenta.idiomas.${valor}`) }));

/** El idioma de un valor cualquiera (del servidor o del combo): lo que no se conoce es español. */
export const idiomaDesde = (valor: unknown): Idioma => idiomaDesdeLib(valor);

export const PROTOCOLOS_ENVIO_MAIL: readonly ProtocoloEnvioMail[] = ["SSL", "TLS", "Otra"];

export const TIPOS_AUTENTICACION_ENVIO_MAIL: readonly TipoAutenticacionEnvioMail[] = ["Plain", "Login", "Otra"];

/** El protocolo de un valor cualquiera: lo que no se conoce queda sin elegir. */
export const protocoloDesde = (valor: unknown): ProtocoloEnvioMail | null =>
    PROTOCOLOS_ENVIO_MAIL.find((protocolo) => protocolo === valor) ?? null;

/** El tipo de autenticación de un valor cualquiera: lo que no se conoce queda sin elegir. */
export const tipoAutenticacionDesde = (valor: unknown): TipoAutenticacionEnvioMail | null =>
    TIPOS_AUTENTICACION_ENVIO_MAIL.find((tipo) => tipo === valor) ?? null;

/** "Otra" se traduce; los nombres técnicos (SSL, TLS, Plain, Login) no. */
const descripcionOpcion = (valor: string) =>
    valor === "Otra" ? tAuth("miCuenta.envioMail.otra") : valor;

/** Opciones del combo de protocolo. */
export const opcionesProtocolo = (): { valor: string; descripcion: string }[] =>
    PROTOCOLOS_ENVIO_MAIL.map((valor) => ({ valor, descripcion: descripcionOpcion(valor) }));

/** Opciones del combo de tipo de autenticación. */
export const opcionesTipoAutenticacion = (): { valor: string; descripcion: string }[] =>
    TIPOS_AUTENTICACION_ENVIO_MAIL.map((valor) => ({ valor, descripcion: descripcionOpcion(valor) }));

export const envioMailVacio = (): EnvioMail => ({
    usuario: "",
    servidor: "",
    puerto: "",
    protocolo: null,
    tipoAutenticacion: null,
    firma: "",
    passwordGuardada: false,
    password: "",
});

/** ¿Hay algo del envío de correo que mandar? (una contraseña tecleada también cuenta). */
export const envioMailCambiado = (actual: EnvioMail, anterior: EnvioMail): boolean =>
    JSON.stringify(actual) !== JSON.stringify(anterior);

/** Texto de ayuda del campo contraseña: si hay una guardada, se dice que se conserva. */
export const marcadorPassword = (envioMail: EnvioMail): string =>
    envioMail.passwordGuardada ? tAuth("miCuenta.envioMail.passwordGuardada") : "";

/** El puerto SMTP tal como se teclea: solo dígitos y como mucho 4 (columna varchar(4)). */
export const soloDigitosPuerto = (valor: string): string => valor.replace(/\D/g, "").slice(0, 4);
