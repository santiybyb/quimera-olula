import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { Criteria } from "@olula/lib/diseño.ts";
import ApiUrls from "#/contabilidad/comun/urls.ts";
import {
    ClaveModelo347,
    DeclaranteModelo347,
    DeleteModelo347,
    EstadoEnvioModelo347,
    GetModelo347,
    GetModelos347,
    Modelo347,
    NuevoModelo347,
    OrigenModelo347,
    PatchModelo347,
    PostModelo347,
    RegistroModelo347,
    ResultadoCalculoModelo347,
    ResultadoEmailsModelo347,
    ResultadoEnvioModelo347,
} from "./diseño.ts";
import { tContabilidad } from "../i18n/index.ts";

const urls = new ApiUrls();
const baseUrl = urls.MODELO_347;

/** Los registros de un modelo caben en una página: no se pagina dentro del detalle. */
const LIMITE_REGISTROS = 10000;

export interface Modelo347Api {
    id: string;
    anio: number;
    ejercicio_id: string | null;
    nif: string;
    nombre: string;
    origen: string;
    complementaria: boolean;
    sustitutiva: boolean;
    total_entidades: number;
    importe_total: number;
    telefono?: string;
    contacto?: string;
    justificante?: string;
    justificante_anterior?: string | null;
    serie_id?: string | null;
    importe_minimo?: number;
    importe_minimo_cobros?: number;
    importe_minimo_efectivo?: number;
    total_inmuebles?: number;
    total_arrendamiento?: number;
}

export interface RegistroModelo347Api {
    id: string;
    modelo_id: string;
    nif_declarado: string;
    nombre: string;
    provincia: string | null;
    clave: string;
    importe: number;
    importe_t1: number;
    importe_t2: number;
    importe_t3: number;
    importe_t4: number;
    importe_metalico: number;
    tercero_id: string | null;
    emails_envio: string | null;
    estado_envio: string | null;
}

const estadoEnvioDesdeApi = (estado: string | null): EstadoEnvioModelo347 =>
    estado === "Por enviar" || estado === "Enviado" ? estado : " ";

export const modelo347DesdeApi = (api: Modelo347Api): Modelo347 => ({
    id: String(api.id),
    anio: api.anio,
    ejercicioId: api.ejercicio_id ?? "",
    nif: api.nif,
    nombre: api.nombre,
    telefono: api.telefono ?? "",
    contacto: api.contacto ?? "",
    justificante: api.justificante ?? "",
    complementaria: api.complementaria,
    sustitutiva: api.sustitutiva,
    justificanteAnterior: api.justificante_anterior ?? "",
    origen: (api.origen || "Facturación") as OrigenModelo347,
    serieId: api.serie_id ?? "",
    importeMinimo: api.importe_minimo ?? 0,
    importeMinimoCobros: api.importe_minimo_cobros ?? 0,
    importeMinimoEfectivo: api.importe_minimo_efectivo ?? 0,
    totalEntidades: api.total_entidades,
    importeTotal: api.importe_total,
    totalInmuebles: api.total_inmuebles ?? 0,
    totalArrendamiento: api.total_arrendamiento ?? 0,
});

export const registroModelo347DesdeApi = (api: RegistroModelo347Api): RegistroModelo347 => ({
    id: String(api.id),
    modeloId: String(api.modelo_id),
    nifDeclarado: api.nif_declarado,
    nombre: api.nombre,
    provincia: api.provincia ?? "",
    clave: api.clave as ClaveModelo347,
    importe: api.importe,
    importeT1: api.importe_t1,
    importeT2: api.importe_t2,
    importeT3: api.importe_t3,
    importeT4: api.importe_t4,
    importeMetalico: api.importe_metalico,
    terceroId: api.tercero_id ?? "",
    emailsEnvio: api.emails_envio ?? "",
    estadoEnvio: estadoEnvioDesdeApi(api.estado_envio),
});

export const nuevoModelo347AApi = (nuevo: NuevoModelo347) => ({
    ejercicio_id: nuevo.ejercicioId,
    empresa_id: nuevo.empresaId || null,
    nif: nuevo.nif,
    nombre: nuevo.nombre,
    telefono: nuevo.telefono,
    contacto: nuevo.contacto,
    justificante: nuevo.justificante,
    origen: nuevo.origen,
    serie_id: nuevo.serieId || null,
});

const CAMPOS_API: Partial<Record<keyof Modelo347, string>> = {
    nif: "nif",
    nombre: "nombre",
    telefono: "telefono",
    contacto: "contacto",
    justificante: "justificante",
    complementaria: "complementaria",
    sustitutiva: "sustitutiva",
    justificanteAnterior: "justificante_anterior",
    origen: "origen",
    serieId: "serie_id",
    importeMinimo: "importe_minimo",
    importeMinimoCobros: "importe_minimo_cobros",
    importeMinimoEfectivo: "importe_minimo_efectivo",
};

export const cambiosModelo347AApi = (cambios: Partial<Modelo347>) =>
    Object.fromEntries(
        Object.entries(cambios)
            .filter(([campo]) => campo in CAMPOS_API)
            .map(([campo, valor]) => [
                CAMPOS_API[campo as keyof Modelo347],
                (campo === "serieId" || campo === "justificanteAnterior") && valor === ""
                    ? null
                    : valor,
            ])
    );

export const cambiosRegistroAApi = (cambios: Partial<RegistroModelo347>) => {
    const api: Record<string, unknown> = {};
    if ("nifDeclarado" in cambios) api.nif_declarado = cambios.nifDeclarado;
    if ("nombre" in cambios) api.nombre = cambios.nombre;
    if ("provincia" in cambios) api.provincia = cambios.provincia || null;
    if ("clave" in cambios) api.clave = cambios.clave;
    if ("importe" in cambios) api.importe = cambios.importe;
    if ("importeMetalico" in cambios) api.importe_metalico = cambios.importeMetalico;
    if ("emailsEnvio" in cambios) api.emails_envio = cambios.emailsEnvio || null;
    if ("estadoEnvio" in cambios) api.estado_envio = cambios.estadoEnvio;
    // Los cuatro trimestres van juntos (el servidor pone a cero los que falten).
    if (["importeT1", "importeT2", "importeT3", "importeT4"].some((c) => c in cambios)) {
        Object.assign(api, {
            importe_t1: cambios.importeT1 ?? 0,
            importe_t2: cambios.importeT2 ?? 0,
            importe_t3: cambios.importeT3 ?? 0,
            importe_t4: cambios.importeT4 ?? 0,
        });
    }
    return api;
};

export const getModelos347: GetModelos347 = async (criteria) =>
    RestAPI.getQuery<Modelo347, Modelo347Api>(baseUrl, criteria, modelo347DesdeApi);

interface DeclaranteModelo347Api {
    empresa_id: number | string;
    nif: string;
    nombre: string;
    telefono: string;
    contacto: string;
}

export const declaranteModelo347DesdeApi = (api: DeclaranteModelo347Api): DeclaranteModelo347 => ({
    empresaId: String(api.empresa_id),
    nif: api.nif ?? "",
    nombre: api.nombre ?? "",
    telefono: api.telefono ?? "",
    contacto: api.contacto ?? "",
});

export const getDeclaranteModelo347 = async (empresaId: string): Promise<DeclaranteModelo347> =>
    RestAPI.getItem<DeclaranteModelo347, DeclaranteModelo347Api>(
        `${baseUrl}/declarante/${empresaId}`, declaranteModelo347DesdeApi);

export const getModelo347: GetModelo347 = async (id) =>
    RestAPI.getItem<Modelo347, Modelo347Api>(`${baseUrl}/${id}`, modelo347DesdeApi);

export const postModelo347: PostModelo347 = async (nuevo) => {
    const respuesta = await RestAPI.post(
        baseUrl,
        nuevoModelo347AApi(nuevo),
        tContabilidad("modelo_347.errorAlCrear")
    );
    return String(respuesta.id);
};

export const patchModelo347: PatchModelo347 = async (id, cambios) => {
    await RestAPI.patch(
        `${baseUrl}/${id}`,
        cambiosModelo347AApi(cambios),
        tContabilidad("modelo_347.errorAlGuardar")
    );
};

export const deleteModelo347: DeleteModelo347 = async (id) => {
    await RestAPI.delete(`${baseUrl}/${id}`, tContabilidad("modelo_347.errorAlBorrar"));
};

export const getRegistrosModelo347 = async (id: string): Promise<RegistroModelo347[]> => {
    const criteria: Criteria = {
        filtro: [],
        orden: ["nombre", "ASC"],
        paginacion: { pagina: 1, limite: LIMITE_REGISTROS },
    };
    const { datos } = await RestAPI.getQuery<RegistroModelo347, RegistroModelo347Api>(
        `${baseUrl}/${id}/registro`,
        criteria,
        registroModelo347DesdeApi
    );
    return datos;
};

export const patchRegistroModelo347 = async (
    id: string,
    registroId: string,
    cambios: Partial<RegistroModelo347>
): Promise<void> => {
    await RestAPI.patch(
        `${baseUrl}/${id}/registro/${registroId}`,
        cambiosRegistroAApi(cambios),
        tContabilidad("modelo_347.errorAlGuardarElRegistro")
    );
};

export const deleteRegistroModelo347 = async (id: string, registroId: string): Promise<void> => {
    await RestAPI.delete(
        `${baseUrl}/${id}/registro/${registroId}`,
        tContabilidad("modelo_347.errorAlBorrarElRegistro")
    );
};

export const calcularModelo347 = async (id: string): Promise<ResultadoCalculoModelo347> => {
    const r = await RestAPI.query<
        object, { registros: number; avisos: string[]; con_email?: number; sin_email?: number }
    >(`${baseUrl}/${id}/calcular`, {}, tContabilidad("modelo_347.errorAlCalcular"));
    return {
        registros: r.registros,
        avisos: r.avisos ?? [],
        conEmail: r.con_email ?? 0,
        sinEmail: r.sin_email ?? 0,
    };
};

export const calcularEmailsModelo347 = async (id: string): Promise<ResultadoEmailsModelo347> => {
    const r = await RestAPI.query<object, { con_email: number; sin_email: number }>(
        `${baseUrl}/${id}/calcular_emails`, {}, tContabilidad("modelo_347.errorAlCalcularEmails"));
    return { conEmail: r.con_email, sinEmail: r.sin_email };
};

export const enviarEmailsModelo347 = async (
    id: string,
    registroIds?: string[]
): Promise<ResultadoEnvioModelo347> => {
    const r = await RestAPI.query<object, { enviados: number; errores: string[] }>(
        `${baseUrl}/${id}/enviar_emails`,
        registroIds ? { registro_ids: registroIds } : {},
        tContabilidad("modelo_347.errorAlEnviarEmails"));
    return { enviados: r.enviados, errores: r.errores ?? [] };
};

export const getFicheroModelo347 = async (id: string): Promise<Blob> =>
    RestAPI.blob(`${baseUrl}/${id}/fichero`, tContabilidad("modelo_347.errorAlGenerarElFichero"));

export const urlReportModelo347 = (id: string): string => `${baseUrl}/${id}/report`;
export const urlHojaModelo347 = (id: string): string => `${baseUrl}/${id}/hoja?formato=xlsx`;

/** La declaración y sus registros en PDF. */
export const getReportModelo347 = async (id: string): Promise<Blob> =>
    RestAPI.blob(urlReportModelo347(id), tContabilidad("modelo_347.errorAlImprimir"));

/** La declaración y sus registros en Excel (xlsx). */
export const getHojaModelo347 = async (id: string): Promise<Blob> =>
    RestAPI.blob(urlHojaModelo347(id), tContabilidad("modelo_347.errorAlExportar"));
