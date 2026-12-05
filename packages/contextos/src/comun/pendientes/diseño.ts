export type EstadoPendiente = "pendiente" | "en_curso" | "hecha";

export type PrioridadPendiente = "baja" | "normal" | "alta";

export type ResponsablePendiente = {
    tipo: "usuario" | "grupo";
    id: string;
};

/** El registro al que se refiere un pendiente (`recurso` es el id del recurso: `ventas.cliente`...). */
export type VinculoPendiente = {
    recurso: string;
    id: string;
    descripcion: string | null;
};

/**
 * Algo que espera al usuario, venga del contexto que venga. Las fechas se guardan como llegan
 * (ISO, fecha o fecha-hora) y no como Date: así no hay desfases de zona horaria.
 */
export type Pendiente = {
    id: string;
    origen: string;
    origenId: string;
    titulo: string;
    descripcion: string | null;
    estado: EstadoPendiente;
    responsable: ResponsablePendiente;
    fecha: string | null;
    fechaFin: string | null;
    prioridad: PrioridadPendiente;
    creadoEn: string | null;
    vinculo: VinculoPendiente | null;
};

export type FuentePendientes = {
    origen: string;
    descripcion: string;
};

export type RespuestaPendientes = {
    datos: Pendiente[];
    total: number;
    fuentes: FuentePendientes[];
    /** Orígenes cuya fuente ha fallado en el servidor (el resto sí se devuelve). */
    errores: string[];
};

export type FiltroPendientes = {
    /** YYYY-MM-DD. Con rango solo salen los que tienen fecha en él. */
    desde?: string;
    hasta?: string;
    origenes?: string[];
    /** Con rango, también los ya hechos (la agenda los pinta tachados en su fecha prevista). */
    conHechas?: boolean;
};

export type GetPendientes = (filtro?: FiltroPendientes) => Promise<RespuestaPendientes>;

export type GrupoPendientes = {
    origen: string;
    descripcion: string;
    pendientes: Pendiente[];
};

/** Enlace a un registro vinculado: sin `ruta` no se sabe abrir; sin permiso sale deshabilitado. */
export type EnlaceVinculo = {
    ruta: string | null;
    habilitado: boolean;
    texto: string;
};

export type VistaAgenda = "semana" | "mes";

/** Un festivo (o día especial) de un calendario laboral, para superponerlo en la agenda. */
export type FestivoAgenda = {
    fecha: string;
    tipo: string;
    descripcion: string;
};
