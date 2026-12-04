import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export type OrigenModelo347 = "Facturación" | "Contabilidad";

/** Clave de operación de la AEAT: el cálculo genera A (adquisiciones, proveedor),
 * B (entregas, cliente) y C (cobros por cuenta de terceros, cliente). */
export type ClaveModelo347 = "A" | "B" | "C" | "D" | "E" | "F" | "G";

/** `co_modelo347_tipo2d.estadoenvio`: los valores que admite la columna en Eneboo.
 * " " es sin estado (sin email o sin calcular). */
export type EstadoEnvioModelo347 = " " | "Por enviar" | "Enviado";

/** Eneboo `co_modelo347`: declaración anual de operaciones con terceros. */
export interface Modelo347 extends Entidad {
    id: string;
    anio: number;
    ejercicioId: string;
    nif: string;
    nombre: string;
    telefono: string;
    contacto: string;
    justificante: string;
    complementaria: boolean;
    sustitutiva: boolean;
    justificanteAnterior: string;
    origen: OrigenModelo347;
    serieId: string;
    importeMinimo: number;
    importeMinimoCobros: number;
    importeMinimoEfectivo: number;
    totalEntidades: number;
    importeTotal: number;
    totalInmuebles: number;
    totalArrendamiento: number;
}

export interface NuevoModelo347 extends Modelo {
    ejercicioId: string;
    /** La empresa del modelo: solo se elige con varias empresas (multiempresa). */
    empresaId: string;
    nif: string;
    nombre: string;
    telefono: string;
    contacto: string;
    justificante: string;
    origen: OrigenModelo347;
    serieId: string;
}

/** Los datos del declarante que propone una empresa (NIF, razón social, teléfono y, como
 * contacto, el administrador), ya con el formato de la declaración. */
export interface DeclaranteModelo347 {
    empresaId: string;
    nif: string;
    nombre: string;
    telefono: string;
    contacto: string;
}

/** Eneboo `co_modelo347_tipo2d`: registro de un declarado. */
export interface RegistroModelo347 extends Entidad {
    id: string;
    modeloId: string;
    nifDeclarado: string;
    nombre: string;
    provincia: string;
    clave: ClaveModelo347;
    importe: number;
    importeT1: number;
    importeT2: number;
    importeT3: number;
    importeT4: number;
    importeMetalico: number;
    terceroId: string;
    emailsEnvio: string;
    estadoEnvio: EstadoEnvioModelo347;
}

export interface ResultadoCalculoModelo347 {
    registros: number;
    avisos: string[];
    /** Al calcular también se buscan los emails de envío. */
    conEmail: number;
    sinEmail: number;
}

export interface ResultadoEmailsModelo347 {
    conEmail: number;
    sinEmail: number;
}

export interface ResultadoEnvioModelo347 {
    enviados: number;
    errores: string[];
}

export type GetModelos347 = (criteria: Criteria) => RespuestaLista<Modelo347>;
export type GetModelo347 = (id: string) => Promise<Modelo347>;
export type PostModelo347 = (nuevo: NuevoModelo347) => Promise<string>;
export type PatchModelo347 = (id: string, cambios: Partial<Modelo347>) => Promise<void>;
export type DeleteModelo347 = (id: string) => Promise<void>;
