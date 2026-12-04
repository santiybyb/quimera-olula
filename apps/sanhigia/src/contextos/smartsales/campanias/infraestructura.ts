import { LegacyAPI, legacyUrl } from "@olula/lib/api/legacy_api.ts";
import { Posicion } from "../comun/geolocalizacion.ts";
import {
    CampaniaAPI,
    CampaniaLista,
    CampaniaListaAPI,
    ClientePrevio,
    ClientePrevioAPI,
    ContactoCreado,
    DatosContacto,
    ResumenCampania,
    ResumenCampaniaAPI,
    TareaEnCurso,
    TipoContacto,
} from "./diseño.ts";
import { campaniaListaDesdeAPI, clientePrevioDesdeAPI, resumenDesdeAPI } from "./dominio.ts";

const accion = (action: string) => legacyUrl("ss_campanias", { action, staticAction: true });

// Artículos y productos padre que tienen datos de afinidad en el modelo de recomendación.
export const buscarProductosAfinidad = async (texto: string): Promise<{ codigo: string; descripcion: string }[]> => {
    const respuesta = await LegacyAPI.get<{ data: { codigo: string; nombre: string | null }[] }>(
        legacyUrl("ss_recomendaciones", { action: "buscar_productos_afinidad", staticAction: true, params: { extra: { texto } } })
    );
    return respuesta.data.map((p) => ({ codigo: p.codigo, descripcion: (p.nombre ?? p.codigo).trim() }));
};

export const previsualizarCampania =async (campania: CampaniaAPI): Promise<ClientePrevio[]> => {
    const respuesta = await LegacyAPI.post<CampaniaAPI, { clientes: ClientePrevioAPI[] }>(accion("previsualizar_campania_comercial"), campania);
    return respuesta.clientes.map(clientePrevioDesdeAPI);
};

export const crearCampania = async (campania: CampaniaAPI): Promise<string> => {
    const respuesta = await LegacyAPI.post<CampaniaAPI, { pk: number }>(accion("crear_campania_comercial"), campania);
    return String(respuesta.pk);
};

export const getCampanias = async (agente: string | null): Promise<CampaniaLista[]> => {
    const respuesta = await LegacyAPI.get<{ campanias: CampaniaListaAPI[] }>(
        legacyUrl("ss_campanias", { action: "dame_campanias_comercial", staticAction: true, params: { extra: { codagente: agente } } })
    );
    return respuesta.campanias.map(campaniaListaDesdeAPI);
};

export const getResumenCampania = async (id: string): Promise<ResumenCampania> => {
    const respuesta = await LegacyAPI.get<ResumenCampaniaAPI>(legacyUrl("ss_campanias", { id, action: "dame_resumen_campania_comercial" }));
    return resumenDesdeAPI(respuesta);
};

// Antes de contactar: la tarea en curso del comercial (solo puede tener una) y el teléfono y el email del cliente.
export const prepararContacto = async (idTrato: string): Promise<{ enCurso: TareaEnCurso | null; datos: DatosContacto }> => {
    const respuesta = await LegacyAPI.get<{
        tarea: { idtarea: number; titulo: string; tipo: string } | null;
        telefono: string | null;
        email: string | null;
    }>(legacyUrl("ss_tareas", { id: idTrato, action: "preparar_contacto_campania" }));
    const tarea = respuesta.tarea;
    return {
        enCurso: tarea ? { id: String(tarea.idtarea), titulo: tarea.titulo, tipo: tarea.tipo } : null,
        datos: { telefono: respuesta.telefono || null, email: respuesta.email || null },
    };
};

// Crea la tarea de hoy del cliente de la campaña, ya en curso, y devuelve sus datos de contacto.
export const contactarCliente = async (idTrato: string, tipo: TipoContacto, posicion: Posicion | null): Promise<ContactoCreado> => {
    const respuesta = await LegacyAPI.post<
        { tipo: TipoContacto; latitud: number | null; longitud: number | null },
        { pk: number; telefono: string | null; email: string | null }
    >(legacyUrl("ss_tareas", { id: idTrato, action: "contactar_trato_campania" }), {
        tipo,
        latitud: posicion?.latitud ?? null,
        longitud: posicion?.longitud ?? null,
    });
    return { idTarea: String(respuesta.pk), telefono: respuesta.telefono, email: respuesta.email };
};
