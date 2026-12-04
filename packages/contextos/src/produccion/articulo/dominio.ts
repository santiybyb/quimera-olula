import { Criteria, Filtro } from "@olula/lib/diseño.ts";
import { MetaModelo, plugin } from "@olula/lib/dominio.ts";
import { comoBooleano, primerError, sinTexto } from "../comun/dominio.ts";
import { tProduccion } from "../i18n/index.ts";
import { ComponenteFabricacion, FabricacionArticulo, ModeloComponente } from "./diseño.ts";

/** Un artículo fabricado necesita un tipo de proceso (el servidor exige además que sea de fabricación). */
export const validarFabricacion = (a: Pick<FabricacionArticulo, "fabricado" | "tipoProcesoId">): string | true =>
    primerError(
        comoBooleano(a.fabricado) && sinTexto(a.tipoProcesoId)
            ? tProduccion("articulo.necesitaTipoProceso") : null,
    );

export const metaFabricacion: MetaModelo<FabricacionArticulo> = {
    campos: {
        fabricado: { requerido: false, tipo: "checkbox" },
        tipoProcesoId: { requerido: false },
    },
    validacion: validarFabricacion,
};

export const fabricacionVacia = (): FabricacionArticulo => ({
    id: "", descripcion: "", fabricado: false, tipoProcesoId: "", tipoProceso: "", porLotes: false, sinStock: false,
    componentes: [], avisos: [],
});

/** Componentes que aún no tienen tarea de consumo. */
export const componentesSinTarea = (componentes: ComponenteFabricacion[]): ComponenteFabricacion[] =>
    componentes.filter((c) => sinTexto(c.tareaProcesoId));

/** Componentes que van por lotes. */
export const componentesPorLotes = (componentes: ComponenteFabricacion[]): ComponenteFabricacion[] =>
    componentes.filter((c) => c.porLotes);

/**
 * Un artículo fabricado que no va por lotes con algún componente por lotes: la trazabilidad hacia
 * delante se cortaría en sus ventas (el servidor no deja marcarlo fabricado y lo avisa).
 */
export const faltaPorLotes = (a: Pick<FabricacionArticulo, "fabricado" | "porLotes" | "componentes">): boolean =>
    comoBooleano(a.fabricado) && !a.porLotes && componentesPorLotes(a.componentes).length > 0;

/** Criteria de los artículos fabricados cuyo código o descripción contiene `texto` (o el de código `id`). */
export const criteriaArticulosFabricados = (texto: string, id?: string): Criteria => ({
    filtro: (id
        ? [["id", "=", id]]
        : { and: [["fabricado", "=", "true"], { or: [["id", "~", texto], ["descripcion", "~", texto]] }] }) as Filtro,
    orden: ["id", "ASC"],
    paginacion: { pagina: 1, limite: 15 },
});

/** Los componentes se dan de alta, cambian y borran solo con el plugin `articulos_compuestos` activo. */
export const edicionComponentes = (): boolean => plugin("articulos_compuestos") === "activo";

/** Un componente es otro artículo, con cantidad por unidad mayor que cero (lo exige también el servidor). */
export const validarComponente = (articuloId: string) => (c: ModeloComponente): string | true =>
    primerError(
        c.componenteArticuloId && c.componenteArticuloId === articuloId
            ? "Un artículo no puede ser componente de sí mismo" : null,
        !(Number(c.cantidad) > 0) ? "La cantidad debe ser mayor que cero" : null,
    );

export const metaComponente = (articuloId: string): MetaModelo<ModeloComponente> => ({
    campos: {
        componenteArticuloId: { requerido: true, tipo: "autocompletar" },
        cantidad: { requerido: true, tipo: "decimal", positivo: true },
    },
    validacion: validarComponente(articuloId),
});

export const nuevoComponenteVacio = (): ModeloComponente => ({
    id: "", componenteArticuloId: "", descripcionComponente: "", cantidad: 1,
});

export const modeloComponente = (c: ComponenteFabricacion): ModeloComponente => ({
    id: c.id, componenteArticuloId: c.articuloId, descripcionComponente: c.descripcion, cantidad: c.cantidad,
});
