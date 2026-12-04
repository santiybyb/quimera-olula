import type { Idioma } from "@olula/lib/i18n/i18n.ts";

/** Idioma preferido del usuario (`usuarios.idioma` en el servidor; sin elegir = español). */
export type { Idioma };

export type ProtocoloEnvioMail = "SSL" | "TLS" | "Otra";

export type TipoAutenticacionEnvioMail = "Plain" | "Login" | "Otra";

/**
 * Configuración SMTP personal del usuario, con la que se mandan sus correos.
 * La contraseña guardada nunca llega del servidor: solo se sabe si hay una
 * (`passwordGuardada`). `password` es la que se teclea en pantalla: vacía
 * significa "mantener la guardada".
 */
export interface EnvioMail {
    usuario: string;
    servidor: string;
    puerto: string;
    protocolo: ProtocoloEnvioMail | null;
    tipoAutenticacion: TipoAutenticacionEnvioMail | null;
    firma: string;
    passwordGuardada: boolean;
    password: string;
}

/**
 * La cuenta del usuario autenticado. Nombre y email solo se leen (los cambia un
 * administrador en Usuarios); el usuario cambia su idioma y su envío de correo.
 */
export interface MiCuenta {
    id: string;
    nombre: string;
    email: string | null;
    idioma: Idioma;
    envioMail: EnvioMail;
}

export type GetMiCuenta = () => Promise<MiCuenta>;

export type PatchMiCuenta = (miCuenta: MiCuenta) => Promise<void>;

/** Guarda el envío de correo y devuelve la cuenta tal como queda en el servidor. */
export type PatchEnvioMail = (envioMail: EnvioMail) => Promise<MiCuenta>;

/** Guarda lo que haya cambiado respecto a `anterior` y devuelve la cuenta resultante. */
export type GuardarMiCuenta = (miCuenta: MiCuenta, anterior: MiCuenta) => Promise<MiCuenta>;
