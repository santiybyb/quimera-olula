import { RestAPI } from "@olula/lib/api/rest_api.ts";
import ComunUrls from "../urls.ts";
import { tComun } from "../i18n/index.ts";
import {
    FiltroPendientes,
    FuentePendientes,
    GetPendientes,
    Pendiente,
    PrioridadPendiente,
    RespuestaPendientes,
    ResponsablePendiente,
    EstadoPendiente,
    VinculoPendiente,
} from "./diseño.ts";

const baseUrl = new ComunUrls().PENDIENTES;

interface PendienteApi {
    id: string;
    origen: string;
    origen_id: string;
    titulo: string;
    descripcion: string | null;
    estado: EstadoPendiente;
    responsable: ResponsablePendiente;
    fecha: string | null;
    fecha_fin: string | null;
    prioridad: PrioridadPendiente;
    creado_en: string | null;
    vinculo: VinculoPendiente | null;
}

interface RespuestaPendientesApi {
    datos: PendienteApi[];
    total: number;
    fuentes: FuentePendientes[];
    errores?: string[];
}

export const pendienteDesdeApi = (p: PendienteApi): Pendiente => ({
    id: p.id,
    origen: p.origen,
    origenId: p.origen_id,
    titulo: p.titulo,
    descripcion: p.descripcion,
    estado: p.estado,
    responsable: p.responsable,
    fecha: p.fecha,
    fechaFin: p.fecha_fin,
    prioridad: p.prioridad,
    creadoEn: p.creado_en,
    vinculo: p.vinculo,
});

export const queryPendientes = (filtro: FiltroPendientes = {}): string => {
    const params = new URLSearchParams();
    if (filtro.desde) params.set("desde", filtro.desde);
    if (filtro.hasta) params.set("hasta", filtro.hasta);
    if (filtro.origenes && filtro.origenes.length > 0) params.set("origen", filtro.origenes.join(","));
    if (filtro.conHechas) params.set("con_hechas", "true");
    const q = params.toString();
    return q ? `?${q}` : "";
};

export const getPendientes: GetPendientes = async (filtro) => {
    const respuesta = await RestAPI.get<RespuestaPendientesApi>(
        `${baseUrl}${queryPendientes(filtro)}`,
        tComun("pendientes.errorAlObtener"),
    );
    const resultado: RespuestaPendientes = {
        datos: respuesta.datos.map(pendienteDesdeApi),
        total: respuesta.total,
        fuentes: respuesta.fuentes ?? [],
        errores: respuesta.errores ?? [],
    };
    return resultado;
};
