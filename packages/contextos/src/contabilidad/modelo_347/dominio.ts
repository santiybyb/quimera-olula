import { ejercicioActual } from "#/contabilidad/asiento/dominio.ts";
import { empresaActual } from "#/valores/empresaActual.ts";
import {
    ClaveModelo347,
    DeclaranteModelo347,
    EstadoEnvioModelo347,
    Modelo347,
    NuevoModelo347,
    RegistroModelo347,
    ResultadoCalculoModelo347,
    ResultadoEmailsModelo347,
    ResultadoEnvioModelo347,
} from "./diseño.ts";
import { tContabilidad } from "../i18n/index.ts";

/** Regla de permisos de los comandos y consultas `contabilidad.modelo_347.*`. */
export const REGLA_MODELO_347 = "contabilidad.modelo_347";

export const ESTADO_SIN_ENVIO: EstadoEnvioModelo347 = " ";
export const ESTADO_POR_ENVIAR: EstadoEnvioModelo347 = "Por enviar";
export const ESTADO_ENVIADO: EstadoEnvioModelo347 = "Enviado";

export const modelo347Vacio = (): Modelo347 => ({
    id: "",
    anio: 0,
    ejercicioId: "",
    nif: "",
    nombre: "",
    telefono: "",
    contacto: "",
    justificante: "",
    complementaria: false,
    sustitutiva: false,
    justificanteAnterior: "",
    origen: "Facturación",
    serieId: "",
    importeMinimo: 3000,
    importeMinimoCobros: 300.51,
    importeMinimoEfectivo: 6000,
    totalEntidades: 0,
    importeTotal: 0,
    totalInmuebles: 0,
    totalArrendamiento: 0,
});

export const nuevoModelo347Inicial = (
    ejercicioId: string = ejercicioActual(),
    empresaId: string = empresaActual()
): NuevoModelo347 => ({
    ejercicioId,
    empresaId,
    nif: "",
    nombre: "",
    telefono: "",
    contacto: "",
    justificante: "",
    origen: "Facturación",
    serieId: "",
});

/** Las empresas del usuario (whoami): con más de una (multiempresa) se elige la del modelo. */
export const empresasDelUsuario = (): { valor: string; descripcion: string }[] => {
    try {
        const whoAmI = JSON.parse(localStorage.getItem("whoami") ?? "{}") as {
            empresas?: { id: string | number; nombre: string }[];
        };
        return (whoAmI.empresas ?? []).map((e) => ({ valor: String(e.id), descripcion: e.nombre }));
    } catch {
        return [];
    }
};

export const hayVariasEmpresas = (empresas: { valor: string }[]): boolean => empresas.length > 1;

/** Los datos del declarante salen de la empresa: al elegirla (o cambiarla) se rellenan de
 * nuevo, y después se pueden cambiar a mano. */
export const conDeclarante = (
    nuevo: NuevoModelo347,
    declarante: DeclaranteModelo347
): NuevoModelo347 => ({
    ...nuevo,
    empresaId: declarante.empresaId || nuevo.empresaId,
    nif: declarante.nif,
    nombre: declarante.nombre,
    telefono: declarante.telefono,
    contacto: declarante.contacto,
});

export const etiquetaModelo347 = (modelo: Modelo347): string =>
    tContabilidad("modelo_347.etiqueta", { anio: modelo.anio, nombre: modelo.nombre });

export const opcionesOrigen = [
    { valor: "Facturación", get descripcion() { return tContabilidad("modelo_347.facturacion"); } },
    { valor: "Contabilidad", get descripcion() { return tContabilidad("modelo_347.contabilidad"); } },
];

const DESCRIPCION_CLAVE: Record<ClaveModelo347, () => string> = {
    A: () => tContabilidad("modelo_347.claveA"),
    B: () => tContabilidad("modelo_347.claveB"),
    C: () => tContabilidad("modelo_347.claveC"),
    D: () => tContabilidad("modelo_347.claveD"),
    E: () => tContabilidad("modelo_347.claveE"),
    F: () => tContabilidad("modelo_347.claveF"),
    G: () => tContabilidad("modelo_347.claveG"),
};

export const descripcionClave = (clave: ClaveModelo347): string =>
    DESCRIPCION_CLAVE[clave]?.() ?? clave;

export const opcionesClave = (Object.keys(DESCRIPCION_CLAVE) as ClaveModelo347[]).map((clave) => ({
    valor: clave,
    get descripcion() { return `${clave} - ${descripcionClave(clave)}`; },
}));

export const opcionesEstadoEnvio = [
    { valor: ESTADO_SIN_ENVIO, get descripcion() { return tContabilidad("modelo_347.sinEstado"); } },
    { valor: ESTADO_POR_ENVIAR, get descripcion() { return tContabilidad("modelo_347.porEnviar"); } },
    { valor: ESTADO_ENVIADO, get descripcion() { return tContabilidad("modelo_347.enviado"); } },
];

export const textoEstadoEnvio = (estado: EstadoEnvioModelo347): string =>
    opcionesEstadoEnvio.find((o) => o.valor === estado)?.descripcion ?? estado;

/** Los registros a los que «Enviar emails» mandaría el correo. */
export const registrosPorEnviar = (registros: RegistroModelo347[]): RegistroModelo347[] =>
    registros.filter((r) => r.estadoEnvio === ESTADO_POR_ENVIAR && r.emailsEnvio.trim() !== "");

const CAMPOS_EDITABLES: (keyof Modelo347)[] = [
    "nif", "nombre", "telefono", "contacto", "justificante", "complementaria",
    "sustitutiva", "justificanteAnterior", "origen", "serieId", "importeMinimo",
    "importeMinimoCobros", "importeMinimoEfectivo",
];

/** Los campos de la cabecera que han cambiado, para el PATCH. */
export const cambiosModelo347 = (
    previo: Modelo347,
    actual: Modelo347
): Partial<Modelo347> =>
    Object.fromEntries(
        CAMPOS_EDITABLES.filter((c) => previo[c] !== actual[c]).map((c) => [c, actual[c]])
    ) as Partial<Modelo347>;

/** Una declaración complementaria o sustitutiva necesita el justificante anterior. */
export const validarModelo347 = (modelo: Modelo347): string | true =>
    (modelo.complementaria || modelo.sustitutiva) && !modelo.justificanteAnterior.trim()
        ? tContabilidad("modelo_347.faltaJustificanteAnterior")
        : true;

export const textoResultadoCalculo = (r: ResultadoCalculoModelo347): string =>
    [tContabilidad("modelo_347.resultadoCalculo", {
        registros: r.registros, conEmail: r.conEmail, sinEmail: r.sinEmail,
    }), ...r.avisos].join("\n");

export const textoResultadoEmails = (r: ResultadoEmailsModelo347): string =>
    tContabilidad("modelo_347.resultadoEmails", { conEmail: r.conEmail, sinEmail: r.sinEmail });

export const textoResultadoEnvio = (r: ResultadoEnvioModelo347): string =>
    [tContabilidad("modelo_347.resultadoEnvio", { enviados: r.enviados }), ...r.errores].join("\n");

/** Nombre del PDF o del Excel de la declaración. */
export const nombreInformeModelo347 = (modelo: Modelo347, extension: "pdf" | "xlsx"): string =>
    `modelo_347_${modelo.anio}.${extension}`;

export const nombreFicheroModelo347 = (modelo: Modelo347): string =>
    `347_${modelo.anio}_${modelo.nif}.txt`;
