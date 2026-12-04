import { TipoTarea } from "../comun/diseño.ts";

export type TipoProducto = "articulo" | "familia" | "subfamilia";

export type Producto = {
    tipo: TipoProducto;
    codigo: string;
    descripcion: string;
};

export type ClienteElegido = {
    codigo: string;
    nombre: string;
};

export type TratoCliente = {
    id: string;
    titulo: string;
};

export type Motivo = {
    id: string;
    descripcion: string;
    activo: boolean;
};

// Artículo recomendado de una subfamilia (modelo de recomendación por artículo). La referencia suele ser
// la de un artículo; a veces es un producto padre (articulos.codpadre), que agrupa variantes.
// La afinidad por artículo del modelo (score = overallrecscore) no es comparable con la de subfamilia (otra
// escala, casi siempre "Baja" con sus umbrales) y falta en dos tercios de los artículos: no se muestra. Se
// ordenan por "indice" (supandnotsuprecindex), que tienen todos. Pendiente de aclarar con quien mantiene el modelo.
export type ArticuloRecomendado = {
    referencia: string;
    descripcion: string;
    indice: number | null;
};

export type ArticuloRecomendadoAPI = {
    parentref: string;
    articulo: string | null;
    score: number | null;
    indice?: number | null;
};

export type Sugerencia = {
    codSubfamilia: string;
    descripcion: string;
    score: number;
    articulos: ArticuloRecomendado[];
};

// Trato de un contacto, sin cliente, desde el que se abre Nueva tarea: la tarea se crea en ese trato
// (como el alta de tarea de legacy) y no se pide cliente.
export type TratoSinCliente = {
    id: string;
    titulo: string;
    contacto: string | null;
};

export type FormularioTarea = {
    cliente: ClienteElegido | null;
    tratoSinCliente: TratoSinCliente | null;
    // Mientras el comercial no lo escribe, el título es el automático (tipo · cliente · motivo).
    titulo: string;
    tituloManual: boolean;
    idTrato: string | null;
    tipo: TipoTarea;
    fecha: string;
    hora: string;
    idMotivo: string | null;
    producto: Producto | null;
    nota: string;
};

export type NuevaTareaAPI = {
    titulo: string;
    fecha: string;
    hora: string;
    tipo: TipoTarea;
    nota: string;
    idmotivo: number | null;
    referencia: string | null;
    codfamilia: string | null;
    codsubfamilia: string | null;
};
