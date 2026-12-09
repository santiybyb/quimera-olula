/**
 * Envío de correo desde Olula con la configuración SMTP personal del usuario
 * (Mi cuenta → Envío mail). Lo usa el modal común `enviar/EnviarCorreo.tsx`,
 * pensado para abrirse desde cualquier pantalla (Ventas, Compras, CRM…).
 */

/** Quién envía: el email del usuario y su firma, si ha configurado el envío. */
export interface RemitenteCorreo {
    email: string | null;
    firma: string | null;
    configurado: boolean;
}

/**
 * Valores con los que se abre el modal. Las direcciones van en texto libre
 * (una o varias separadas por coma, punto y coma o espacios) y el cuerpo en
 * texto plano: cada línea será un párrafo del editor.
 */
export interface CorreoInicial {
    para?: string;
    cc?: string;
    cco?: string;
    asunto?: string;
    cuerpo?: string;
    adjuntos?: File[];
}

/** El correo tal como se edita en el modal. */
export interface Correo {
    para: string;
    cc: string;
    cco: string;
    asunto: string;
    /** El cuerpo en HTML, tal como lo da el editor. */
    cuerpoHtml: string;
    incluirFirma: boolean;
    adjuntos: File[];
}

export type CampoDirecciones = "para" | "cc" | "cco";

/** Errores de validación por campo (solo los campos con error). */
export type ErroresCorreo = Partial<Record<CampoDirecciones, string>>;

export type GetRemitenteCorreo = () => Promise<RemitenteCorreo>;

export type PostCorreo = (correo: Correo) => Promise<void>;
