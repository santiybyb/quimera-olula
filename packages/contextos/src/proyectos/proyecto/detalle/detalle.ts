import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { getTareasVinculadas } from "#/comun/tarea/infraestructura.ts";
import { ejecutarListaProcesos, MetaModelo } from "@olula/lib/dominio.ts";
import { Tarea } from "#/comun/tarea/diseño.ts";
import { puede } from "@olula/lib/dominio.ts";
import { Proyecto } from "../diseño.js";
import { getProyecto, patchProyecto } from "../infraestructura.js";
import { ContextoDetalleProyecto, EstadoDetalleProyecto } from "./diseño.js";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleProyecto, ContextoDetalleProyecto>;

const pipeProyecto = ejecutarListaProcesos<EstadoDetalleProyecto, ContextoDetalleProyecto>;

export const metaProyecto: MetaModelo<Proyecto> = {
    campos: {
        nombre: { requerido: true, minimo: 3 },
        estado: { requerido: true },
        fechaInicio: { requerido: true, tipo: 'fecha' },
        fechaFin: { requerido: false, tipo: 'fecha' },
    },
    editable: (proyecto: Proyecto) => proyecto.estado !== 'CERRADO',
};

export const proyectoInicial = (): Proyecto => ({
    id: '',
    nombre: '',
    nombreCompleto: '',
    estado: 'ABIERTO',
    fechaInicio: new Date(),
    fechaFin: null,
});

export const contextoDetalleProyectoInicial: ContextoDetalleProyecto = {
    estado: 'INICIAL',
    proyecto: proyectoInicial(),
    tareas: [],
};

/** Recurso con el que las tareas genéricas se vinculan a un proyecto. */
export const RECURSO_PROYECTO = "proyectos.proyecto";

/**
 * Tareas vinculadas al proyecto. Son un complemento de la ficha: si el usuario no puede leer
 * tareas (o la consulta falla) el proyecto se abre igual, sin ellas.
 */
const leerTareas = async (idProyecto: string): Promise<Tarea[]> => {
    if (!puede("comun.tarea")) return [];
    try {
        const { datos } = await getTareasVinculadas(RECURSO_PROYECTO, idProyecto);
        return datos;
    } catch {
        return [];
    }
};

export const refrescarTareas: ProcesarDetalle = async (contexto) => ({
    ...contexto,
    tareas: await leerTareas(contexto.proyecto.id),
});

export const refrescarProyecto: ProcesarDetalle = async (contexto) => {
    const proyecto = await getProyecto(contexto.proyecto.id);
    return [
        { ...contexto, proyecto },
        [["proyecto_cambiado", proyecto]],
    ];
};

export const guardarProyecto = async (
    contexto: ContextoDetalleProyecto,
    proyecto: Proyecto
): Promise<void> => {
    if (proyecto.nombre !== contexto.proyecto.nombre ||
        proyecto.fechaFin !== contexto.proyecto.fechaFin) {
        await patchProyecto(proyecto.id, proyecto);
    }
};

export const cargarProyecto: (_: string) => ProcesarDetalle =
    (idProyecto) => async (contexto) => {
        const [proyecto, tareas] = await Promise.all([getProyecto(idProyecto), leerTareas(idProyecto)]);
        return pipeProyecto(contexto, [
            async (ctx) => ({ ...ctx, proyecto, tareas }),
            'ABIERTO',
        ]);
    };

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const idProyecto = payload as string;
    if (idProyecto) {
        return cargarProyecto(idProyecto)(contexto);
    }
    return { ...contexto, estado: 'INICIAL', proyecto: proyectoInicial(), tareas: [] };
};
