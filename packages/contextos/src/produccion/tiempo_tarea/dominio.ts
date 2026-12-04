import { MetaModelo } from "@olula/lib/dominio.ts";
import { motivoNumeroNoValido, motivoTextoNoValido, primerError, sinTexto } from "../comun/dominio.ts";
import { nombreTarea } from "../tipo_proceso/dominio.ts";
import { NuevoTiempoTarea, TiempoTarea } from "./diseño.ts";
import { tProduccion } from "../i18n/index.ts";

/** Longitud de la referencia del artículo en pr_costestarea.mtd. */
export const LONGITUD_ARTICULO_TIEMPO = 22;

export const validarTiempoTarea = (t: NuevoTiempoTarea): string | true =>
    primerError(
        sinTexto(t.tipoCentroId) ? tProduccion("tiempo_tarea.tipoCentroObligatorio") : null,
        sinTexto(t.tareaProcesoId) ? tProduccion("tiempo_tarea.tareaObligatoria") : null,
        motivoTextoNoValido(t.articuloId, tProduccion("comun.elArticulo"), LONGITUD_ARTICULO_TIEMPO, false),
        motivoNumeroNoValido(t.costeInicial, tProduccion("tiempo_tarea.elTiempoInicial")),
        motivoNumeroNoValido(t.costeUnidad, tProduccion("tiempo_tarea.elTiempoPorUnidad")),
    );

const campos = {
    tipoCentroId: { requerido: true },
    tareaProcesoId: { requerido: true },
    articuloId: { requerido: false },
    costeInicial: { requerido: false, tipo: "numero" as const },
    costeUnidad: { requerido: false, tipo: "numero" as const },
};

export const tiempoTareaVacio = (): TiempoTarea => ({
    id: "", tipoCentroId: "", tipoCentro: "", tareaProcesoId: "", tarea: "", codigoTarea: "", tipoProcesoId: "",
    tipoProceso: "", articuloId: "", articulo: "", costeInicial: null, costeUnidad: null,
});

/** Constante estable (no función) para el formulario de alta. */
export const nuevoTiempoTareaVacio: NuevoTiempoTarea = {
    tipoCentroId: "", tareaProcesoId: "", articuloId: "", articulo: "", costeInicial: null, costeUnidad: null,
};

export const metaTiempoTarea: MetaModelo<TiempoTarea> = { campos, validacion: validarTiempoTarea };
export const metaNuevoTiempoTarea: MetaModelo<NuevoTiempoTarea> = { campos, validacion: validarTiempoTarea };

/** La tarea del tiempo como en el selector: «tipo de proceso · código - descripción». */
export const tareaDelTiempo = (t: Pick<TiempoTarea, "tipoProcesoId" | "codigoTarea" | "tarea">): string =>
    [t.tipoProcesoId, nombreTarea(t.codigoTarea, t.tarea)].filter(Boolean).join(" · ");

/** "Todos" si el tiempo no es de un artículo concreto. */
export const articuloDelTiempo = (t: Pick<TiempoTarea, "articuloId" | "articulo">): string =>
    t.articuloId ? [t.articuloId, t.articulo].filter(Boolean).join(" - ") : tProduccion("tiempo_tarea.todos");
