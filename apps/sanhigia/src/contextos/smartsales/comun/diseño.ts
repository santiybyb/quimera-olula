export type NivelAfinidad = "muy_alta" | "alta" | "media" | "baja";

export type Agente = {
    codigo: string;
    nombre: string;
};

export type AgenteAPI = {
    codagente: string;
    nombreap: string;
};

export type UsuarioSmartsales = {
    agente: string;
    superusuario: boolean;
    tipoTratoFarma: string | null;
    tipoTratoVentaProducto: string | null;
    tipoTratoTareaUnica: string | null;
    // Tipo interno de los tratos de las campañas comerciales: no se elige ni se ve fuera de su campaña.
    tipoTratoCampania: string | null;
    grupo: string | null;
    empresa: number | null;
};

export type UsuarioSmartsalesAPI = {
    agente: string | null;
    superuser: boolean;
    tratolicenciafarma: number | string | null;
    tratoventaproducto: number | string | null;
    tratotareaunica: number | string | null;
    tratocampaniacomercial?: number | string | null;
    group: string | null;
    company: number | null;
};

export type TipoTarea = "Llamada" | "Email" | "Whatsapp" | "Cita";

export type EstadoTarea = "completada" | "en_curso" | "atrasada";

export type Tarea = {
    id: string;
    titulo: string;
    fecha: string;
    hora: string | null;
    tipo: TipoTarea;
    completada: boolean;
    enCurso: boolean;
    nombreCliente: string | null;
    nombreContacto: string | null;
    // Cliente del trato o de la incidencia (para la distancia en la Agenda).
    codCliente: string | null;
};

export type NumeroTrimestre = 1 | 2 | 3 | 4;

export type Trimestre = {
    año: number;
    numero: NumeroTrimestre;
};

export type Periodo =
    | { tipo: "trimestres"; trimestres: Trimestre[] }
    | { tipo: "fechas"; desde: string; hasta: string };

export type RangoFechas = {
    desde: string;
    hasta: string;
};

// Página de una lista de la API legacy: siguiente es el cursor (page.next) o null si no hay más.
export type Pagina<T> = {
    elementos: T[];
    siguiente: unknown | null;
};
