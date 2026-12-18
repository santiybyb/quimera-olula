import { Criteria } from "@olula/lib/diseño.ts";
import { MetaModelo } from "@olula/lib/dominio.ts";
import { fechaActual } from "@olula/lib/fecha.ts";
import {
    AlmacenDestino, FormatoExportacion,
    ArticuloTallas, ProveedorPlan, CabeceraPlanProduccion, CambiosPlanProduccion, DestinoLineas, LineaPlanProduccion, TallaLinea,
} from "./diseño.ts";

/* ------------------------------------------------------------------ */
/* Cabecera                                                            */
/* ------------------------------------------------------------------ */

export const hoy = (): string => fechaActual().slice(0, 10);

/**
 * La misma fecha (YYYY-MM-DD) un mes después. Si ese día no existe en el mes
 * siguiente (31 de enero), el último día de ese mes.
 */
export const unMesDespues = (fecha: string): string => {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    const ultimoDia = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
    return new Date(Date.UTC(anio, mes, Math.min(dia, ultimoDia))).toISOString().slice(0, 10);
};

export const cabeceraPlanVacia: CabeceraPlanProduccion = {
    id: "",
    descripcion: "",
    fecha: "",
    fechaSolicitada: null,
    fechaProveedor: null,
    estado: "Abierto",
    cantidad: 0,
    codigoProveedor: null,
    proveedor: null,
    pedidos: [],
    observaciones: "",
    proveedorId: null,
    nombreProveedor: null,
    almacenId: null,
    nombreAlmacen: null,
    fechaEntrega: null,
};

/**
 * No se usa `tipo: "fecha"`: las fechas del dominio son strings 'YYYY-MM-DD'
 * y ese tipo las convertiría a Date.
 */
export const metaCabeceraPlan: MetaModelo<CabeceraPlanProduccion> = {
    campos: {
        descripcion: { requerido: true },
        fecha: { requerido: true },
        estado: { requerido: true },
    },
};

/** Almacén destino por defecto de los planes nuevos. */
export const ALMACEN_DEFECTO = "AWEB";

export const destinoVacio: DestinoLineas = {
    proveedorId: null,
    nombreProveedor: null,
    almacenId: null,
    nombreAlmacen: null,
    fechaEntrega: null,
};

/**
 * Destino de un plan nuevo: el almacén elegido en el alta (AWEB si no se eligió) y,
 * si se eligió, el proveedor.
 */
export const destinoPlanNuevo = (
    almacenId: string | null | undefined,
    nombreAlmacen: string | null,
    proveedor?: { id?: string | null; nombre?: string | null }
): DestinoLineas => ({
    ...destinoVacio,
    almacenId: almacenId || ALMACEN_DEFECTO,
    nombreAlmacen,
    proveedorId: proveedor?.id || null,
    nombreProveedor: proveedor?.id ? proveedor.nombre ?? null : null,
});

/**
 * Destino de la copia de un plan: su proveedor y su almacén (el de por defecto si
 * no tiene). La fecha de entrega no se copia.
 */
export const destinoCopia = (original: CabeceraPlanProduccion, nombreAlmacenDefecto: string | null): DestinoLineas => ({
    ...destinoVacio,
    proveedorId: original.proveedorId,
    nombreProveedor: original.nombreProveedor,
    almacenId: original.almacenId ?? ALMACEN_DEFECTO,
    nombreAlmacen: original.almacenId ? original.nombreAlmacen : nombreAlmacenDefecto,
});

/**
 * Un plan sin líneas no guarda proveedor, almacén ni fecha de entrega (viven en las
 * líneas): al releerlo del servidor se conservan los que tenía la cabecera, que son
 * los que heredarán las primeras líneas.
 */
/**
 * Cabecera al cargar un plan. Si no tiene líneas, toma el destino con que nació (alta
 * o copia) y, si sigue sin almacén, el de por defecto (AWEB). Con líneas, la del servidor.
 */
export const cabeceraAlCargar = (
    leida: CabeceraPlanProduccion,
    lineas: LineaPlanProduccion[],
    destino?: DestinoLineas
): CabeceraPlanProduccion => {
    if (lineas.length > 0) return leida;
    const conDestino = destino ? { ...leida, ...destino } : leida;
    return conDestino.almacenId
        ? conDestino
        : { ...conDestino, almacenId: ALMACEN_DEFECTO, nombreAlmacen: null };
};

export const conservarDestinoSinLineas = (
    leida: CabeceraPlanProduccion,
    lineas: LineaPlanProduccion[],
    anterior: CabeceraPlanProduccion
): CabeceraPlanProduccion =>
    lineas.length > 0 ? leida : { ...leida, ...destinoDeCabecera(anterior) };

export const destinoDeCabecera = (c: CabeceraPlanProduccion): DestinoLineas => ({
    proveedorId: c.proveedorId,
    nombreProveedor: c.nombreProveedor,
    almacenId: c.almacenId,
    nombreAlmacen: c.nombreAlmacen,
    fechaEntrega: c.fechaEntrega,
});

/** Cambios de cabecera a enviar al servidor (solo los campos que difieren). */
export const cambiosCabecera = (
    original: CabeceraPlanProduccion,
    nueva: CabeceraPlanProduccion
): CambiosPlanProduccion => {
    const campos = [
        "descripcion", "fecha", "fechaSolicitada", "fechaProveedor", "estado",
        "observaciones", "proveedorId", "almacenId", "fechaEntrega",
    ] as const;
    const cambios: Record<string, unknown> = {};
    for (const campo of campos) {
        if ((original[campo] ?? null) !== (nueva[campo] ?? null)) {
            cambios[campo] = nueva[campo];
        }
    }
    return cambios as CambiosPlanProduccion;
};

/* ------------------------------------------------------------------ */
/* Rejilla: columnas, totales y edición                                */
/* ------------------------------------------------------------------ */

export interface ColumnaTalla {
    talla: string;
    descripcion: string;
    grupo: string;
    orden: number | null;
}

/**
 * Columnas de talla = unión de las tallas de todas las líneas. Los grupos se
 * ordenan por primera aparición; dentro de cada grupo por `orden` (nulls al
 * final) y luego por código.
 */
export const columnasTalla = (lineas: LineaPlanProduccion[]): ColumnaTalla[] => {
    const grupos: string[] = [];
    const porTalla = new Map<string, ColumnaTalla>();

    for (const linea of lineas) {
        for (const t of linea.tallas) {
            if (!grupos.includes(t.grupo)) grupos.push(t.grupo);
            if (!porTalla.has(t.talla)) {
                porTalla.set(t.talla, {
                    talla: t.talla, descripcion: t.descripcion, grupo: t.grupo, orden: t.orden,
                });
            }
        }
    }

    return [...porTalla.values()].sort((a, b) => {
        const g = grupos.indexOf(a.grupo) - grupos.indexOf(b.grupo);
        if (g !== 0) return g;
        if (a.orden !== b.orden) {
            if (a.orden === null) return 1;
            if (b.orden === null) return -1;
            return a.orden - b.orden;
        }
        return a.talla.localeCompare(b.talla, "es", { numeric: true });
    });
};

/** Cantidad de una talla en una línea; undefined si la referencia no tiene esa talla. */
export const cantidadTalla = (linea: LineaPlanProduccion, talla: string): number | undefined =>
    linea.tallas.find((t) => t.talla === talla)?.cantidad;

export const totalLinea = (linea: LineaPlanProduccion): number =>
    linea.tallas.reduce((suma, t) => suma + t.cantidad, 0);

export const totalColumna = (lineas: LineaPlanProduccion[], talla: string): number =>
    lineas.reduce((suma, l) => suma + (cantidadTalla(l, talla) ?? 0), 0);

export const totalGeneral = (lineas: LineaPlanProduccion[]): number =>
    lineas.reduce((suma, l) => suma + totalLinea(l), 0);

export const cambiarCantidad = (
    lineas: LineaPlanProduccion[],
    indice: number,
    talla: string,
    cantidad: number
): LineaPlanProduccion[] =>
    lineas.map((l, i) =>
        i !== indice
            ? l
            : { ...l, tallas: l.tallas.map((t) => (t.talla === talla ? { ...t, cantidad } : t)) }
    );

export const quitarLinea = (lineas: LineaPlanProduccion[], indice: number): LineaPlanProduccion[] =>
    lineas.filter((_, i) => i !== indice);

export const normalizar = (texto: string): string =>
    texto.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

const mismaReferencia = (a: string, b: string) => normalizar(a) === normalizar(b);

/** Quita las líneas cuya referencia esté en `referencias` (selección múltiple). */
export const quitarLineas = (lineas: LineaPlanProduccion[], referencias: string[]): LineaPlanProduccion[] =>
    lineas.filter((l) => !referencias.some((r) => mismaReferencia(l.referencia, r)));

export const lineaDesdeArticulo = (
    articulo: ArticuloTallas,
    destino: DestinoLineas,
    descripcion?: string,
    cantidades: Record<string, number> = {}
): LineaPlanProduccion => ({
    referencia: articulo.referencia,
    descripcion: descripcion || articulo.descripcion,
    ...destino,
    pedidoId: null,
    codigoPedido: null,
    tallas: articulo.tallas.map((t): TallaLinea => ({ ...t, cantidad: cantidades[t.talla] ?? 0 })),
});

/** Cantidad por defecto al añadir una referencia a mano. */
export const CANTIDAD_DEFECTO = 100;

/**
 * Reparte `total` unidades entre las tallas del artículo en números enteros que suman
 * `total`: según su escandallo propio si lo tiene (y suma 100) y, si no, a partes iguales.
 * Los restos del redondeo van a las tallas con mayor parte decimal (a igualdad, las primeras).
 */
export const repartirCantidad = (articulo: ArticuloTallas, total: number): Record<string, number> => {
    const tallas = articulo.tallas.map((t) => t.talla);
    if (tallas.length === 0 || !(total > 0)) return {};
    const escandallo = articulo.escandallo;
    const sumaEscandallo = escandallo ? tallas.reduce((s, t) => s + (escandallo[t] ?? 0), 0) : 0;
    const pesos = escandallo && Math.abs(sumaEscandallo - 100) < 0.01
        ? tallas.map((t) => escandallo[t] ?? 0)
        : tallas.map(() => 1);
    const sumaPesos = pesos.reduce((s, p) => s + p, 0);
    const exactas = pesos.map((p) => (total * p) / sumaPesos);
    const enteras = exactas.map(Math.floor);
    let resto = total - enteras.reduce((s, c) => s + c, 0);
    const porDecimales = exactas
        .map((e, i) => ({ i, decimal: e - enteras[i] }))
        .sort((a, b) => b.decimal - a.decimal || a.i - b.i);
    for (const { i } of porDecimales) {
        if (resto <= 0) break;
        enteras[i] += 1;
        resto -= 1;
    }
    return Object.fromEntries(tallas.map((t, i) => [t, enteras[i]]));
};

/**
 * Destino de una línea añadida a mano o pegada: el de la cabecera, con su fecha de
 * entrega o, si no la tiene, la fecha solicitada del plan.
 */
export const destinoLineaNueva = (c: CabeceraPlanProduccion): DestinoLineas => ({
    ...destinoDeCabecera(c),
    fechaEntrega: c.fechaEntrega || c.fechaSolicitada || null,
});

/** Añade una línea nueva; lanza error si la referencia ya está en la rejilla. */
export const anadirLinea = (
    lineas: LineaPlanProduccion[],
    articulo: ArticuloTallas,
    destino: DestinoLineas,
    cantidades: Record<string, number> = {}
): LineaPlanProduccion[] => {
    if (lineas.some((l) => mismaReferencia(l.referencia, articulo.referencia))) {
        throw new Error(`La referencia ${articulo.referencia} ya está en la rejilla`);
    }
    return [...lineas, lineaDesdeArticulo(articulo, destino, undefined, cantidades)];
};

/** Aplica a todas las líneas los valores de destino que no sean nulos. */
export const aplicarDestino = (lineas: LineaPlanProduccion[], destino: DestinoLineas): LineaPlanProduccion[] =>
    lineas.map((l) => ({
        ...l,
        ...(destino.proveedorId ? { proveedorId: destino.proveedorId, nombreProveedor: destino.nombreProveedor } : {}),
        ...(destino.almacenId ? { almacenId: destino.almacenId, nombreAlmacen: destino.nombreAlmacen } : {}),
        ...(destino.fechaEntrega ? { fechaEntrega: destino.fechaEntrega } : {}),
    }));

const claveRejilla = (lineas: LineaPlanProduccion[]): string =>
    JSON.stringify(
        lineas.map((l) => [
            l.id ?? null,
            l.referencia,
            l.descripcion,
            l.proveedorId ?? null,
            l.almacenId ?? null,
            l.fechaEntrega ?? null,
            l.tallas.filter((t) => t.cantidad > 0).map((t) => [t.talla, t.cantidad]),
        ])
    );

export const rejillaModificada = (
    original: LineaPlanProduccion[],
    actual: LineaPlanProduccion[]
): boolean => claveRejilla(original) !== claveRejilla(actual);

/* ------------------------------------------------------------------ */
/* Pegado desde Excel                                                  */
/* ------------------------------------------------------------------ */

export interface FilaPegada {
    /** Número de línea en el texto pegado (1 = cabecera). */
    fila: number;
    referencia: string;
    descripcion: string;
    /** Cantidad por etiqueta de talla de la Excel (solo celdas con valor). */
    cantidades: Record<string, number>;
    /**
     * Fecha de la columna Delivery Date (YYYY-MM-DD). Si la celda está vacía, la última
     * fecha encontrada en las filas anteriores; null si no hay columna ni fecha previa.
     */
    fechaEntrega: string | null;
    errores: string[];
}

export interface ResultadoParseo {
    error?: string;
    etiquetasTalla: string[];
    filas: FilaPegada[];
}

export const ERROR_SIN_CABECERA = "Copia también la fila de cabecera";

/**
 * Interpreta una celda de cantidad: vacía = sin cantidad (null); acepta enteros
 * y separador de miles ("1.000", "1,000"). Negativos, decimales o texto = error.
 */
export const parsearCantidad = (texto: string): { valor: number | null; error?: string } => {
    const t = texto.trim();
    if (t === "") return { valor: null };
    if (/^\d+$/.test(t)) return { valor: parseInt(t, 10) };
    if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return { valor: parseInt(t.replace(/[.,]/g, ""), 10) };
    if (/^-\d/.test(t)) return { valor: null, error: `"${t}" es una cantidad negativa` };
    if (/^\d+[.,]\d+$/.test(t)) return { valor: null, error: `"${t}" no es un número entero` };
    return { valor: null, error: `"${t}" no es una cantidad válida` };
};

const fechaIso = (anio: number, mes: number, dia: number): string | null => {
    const d = new Date(Date.UTC(anio, mes - 1, dia));
    if (d.getUTCFullYear() !== anio || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return null;
    return d.toISOString().slice(0, 10);
};

/**
 * Interpreta la celda de fecha de entrega tal como la copia Excel. Admite
 * AAAA-MM-DD, MM-DD-AA(AA) (el formato de la hoja exportada), DD/MM/AA(AA) y el
 * número de serie de Excel. Si el mes no cuadra (> 12) se prueba con día y mes al
 * revés. Vacía = sin fecha (null).
 */
export const parsearFechaEntrega = (texto: string): { valor: string | null; error?: string } => {
    const t = texto.trim();
    if (t === "") return { valor: null };
    const invalida = { valor: null, error: `"${t}" no es una fecha de entrega válida` };

    if (/^\d{5}$/.test(t)) {
        const d = new Date(Date.UTC(1899, 11, 30) + parseInt(t, 10) * 86400000);
        return { valor: d.toISOString().slice(0, 10) };
    }
    const iso = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (iso) {
        const valor = fechaIso(+iso[1], +iso[2], +iso[3]);
        return valor ? { valor } : invalida;
    }
    const partes = t.match(/^(\d{1,2})([-/.])(\d{1,2})[-/.](\d{2}|\d{4})$/);
    if (!partes) return invalida;
    const [a, separador, b, anioTexto] = [+partes[1], partes[2], +partes[3], partes[4]];
    const anio = anioTexto.length === 2 ? 2000 + +anioTexto : +anioTexto;
    // Con guiones, mes-día (hoja exportada); con barras o puntos, día/mes
    const [mes, dia] = separador === "-" ? [a, b] : [b, a];
    const valor = mes <= 12 ? fechaIso(anio, mes, dia) : fechaIso(anio, dia, mes);
    return valor ? { valor } : invalida;
};

const esColumnaFechaEntrega = (cabecera: string): boolean =>
    cabecera.includes("delivery") || cabecera.includes("entrega");

/**
 * Columnas de la Excel que no son tallas y no se importan: totales y las de la hoja
 * exportada (proveedor, plan, pedido, fecha de entrega...). Se comparan normalizadas.
 */
const COLUMNAS_IGNORADAS = [
    "total", "pedido", "entrega", "delivery", "order", "supplier", "proveedor", "plan", "almacen", "fecha",
];

const esColumnaIgnorada = (cabecera: string): boolean =>
    COLUMNAS_IGNORADAS.some((palabra) => cabecera.includes(palabra));

/**
 * Parsea el TSV que Excel deja en el portapapeles (con la fila de cabecera). Una fila
 * con la Delivery Date vacía toma la última fecha encontrada en las filas anteriores.
 */
export const parsearPegado = (texto: string): ResultadoParseo => {
    const lineas = texto.split(/\r\n|\n|\r/);
    const indiceCabecera = lineas.findIndex((l) => l.trim() !== "");
    const sinCabecera: ResultadoParseo = { error: ERROR_SIN_CABECERA, etiquetasTalla: [], filas: [] };
    if (indiceCabecera < 0) return sinCabecera;

    const cabecera = lineas[indiceCabecera].split("\t");
    let colReferencia = -1;
    let colDescripcion = -1;
    let colFechaEntrega = -1;
    const colsTalla: { etiqueta: string; indice: number }[] = [];

    cabecera.forEach((celda, indice) => {
        const etiqueta = celda.trim();
        const h = normalizar(etiqueta);
        if (h === "") return;
        if (colReferencia < 0 && h.startsWith("referencia")) colReferencia = indice;
        else if (colDescripcion < 0 && h.includes("descrip")) colDescripcion = indice;
        else if (colFechaEntrega < 0 && esColumnaFechaEntrega(h)) colFechaEntrega = indice;
        else if (esColumnaIgnorada(h)) return;
        else if (!colsTalla.some((c) => c.etiqueta === etiqueta)) colsTalla.push({ etiqueta, indice });
    });

    if (colReferencia < 0) return sinCabecera;

    const filas: FilaPegada[] = [];
    let ultimaFecha: string | null = null;
    lineas.slice(indiceCabecera + 1).forEach((linea, i) => {
        if (linea.trim() === "") return;
        const celdas = linea.split("\t");
        const referencia = (celdas[colReferencia] ?? "").trim();
        if (referencia === "" || normalizar(referencia).startsWith("total")) return;

        const cantidades: Record<string, number> = {};
        const errores: string[] = [];
        for (const { etiqueta, indice } of colsTalla) {
            const { valor, error } = parsearCantidad(celdas[indice] ?? "");
            if (error) errores.push(`Talla ${etiqueta}: ${error}`);
            else if (valor !== null) cantidades[etiqueta] = valor;
        }
        const fecha = colFechaEntrega >= 0
            ? parsearFechaEntrega(celdas[colFechaEntrega] ?? "")
            : { valor: null };
        if (fecha.error) errores.push(`Delivery Date: ${fecha.error}`);
        if (fecha.valor) ultimaFecha = fecha.valor;

        filas.push({
            fila: indiceCabecera + 2 + i,
            referencia,
            descripcion: colDescripcion >= 0 ? (celdas[colDescripcion] ?? "").trim() : "",
            cantidades,
            fechaEntrega: fecha.valor ?? (fecha.error ? null : ultimaFecha),
            errores,
        });
    });

    return { etiquetasTalla: colsTalla.map((c) => c.etiqueta), filas };
};

export interface FilaResuelta {
    fila: number;
    referencia: string;
    descripcion: string;
    /** Cantidad por código de talla del artículo (vacío si hay error). */
    cantidades: Record<string, number>;
    /** Suma de las cantidades de la fila tal como venían en la Excel (también si hay error). */
    unidades: number;
    /** Fecha de entrega de la columna Delivery Date; null si no venía. */
    fechaEntrega: string | null;
    articulo?: ArticuloTallas;
    error?: string;
    /** Proveedor que se pone a la línea (por defecto del artículo, elegido al pegar). */
    proveedor?: { id: string; nombre: string | null };
    /** Fila válida que no se importa, y por qué (p. ej. es de otro proveedor). */
    excluida?: string;
}

/**
 * Resuelve las etiquetas de talla de la Excel contra las tallas de cada
 * referencia (primero por código, después por descripción, sin distinguir
 * mayúsculas) y marca las filas con error.
 */
export const resolverPegado = (
    filas: FilaPegada[],
    articulos: ArticuloTallas[]
): FilaResuelta[] => {
    const porReferencia = new Map(articulos.map((a) => [normalizar(a.referencia), a]));
    const vistas = new Set<string>();

    return filas.map((f): FilaResuelta => {
        const clave = normalizar(f.referencia);
        const errores = [...f.errores];
        const articulo = porReferencia.get(clave);
        const cantidades: Record<string, number> = {};

        if (!articulo) {
            errores.push("La referencia no existe");
        } else {
            for (const [etiqueta, cantidad] of Object.entries(f.cantidades)) {
                const e = normalizar(etiqueta);
                const talla =
                    articulo.tallas.find((t) => normalizar(t.talla) === e) ??
                    articulo.tallas.find((t) => normalizar(t.descripcion) === e);
                if (talla) cantidades[talla.talla] = cantidad;
                else if (cantidad > 0) errores.push(`La referencia no tiene la talla ${etiqueta}`);
            }
        }
        if (vistas.has(clave)) errores.push("Referencia repetida en el pegado");
        vistas.add(clave);

        return {
            fila: f.fila,
            referencia: articulo?.referencia ?? f.referencia,
            descripcion: f.descripcion,
            cantidades: errores.length > 0 ? {} : cantidades,
            unidades: Object.values(f.cantidades).reduce((a, b) => a + b, 0),
            fechaEntrega: f.fechaEntrega,
            articulo,
            error: errores.length > 0 ? errores.join("; ") : undefined,
        };
    });
};

export const filasValidas = (filas: FilaResuelta[]) => filas.filter((f) => !f.error && !f.excluida && f.articulo);

export interface ProveedorPegado {
    id: string;
    nombre: string | null;
    /** Filas válidas del pegado cuyo artículo tiene este proveedor por defecto. */
    articulos: number;
}

/** Proveedores por defecto de los artículos pegados (filas válidas), por orden de aparición. */
export const proveedoresPorDefecto = (filas: FilaResuelta[]): ProveedorPegado[] => {
    const proveedores: ProveedorPegado[] = [];
    for (const fila of filas) {
        const id = !fila.error && fila.articulo?.proveedorId;
        if (!id) continue;
        const ya = proveedores.find((p) => p.id === id);
        if (ya) ya.articulos += 1;
        else proveedores.push({ id, nombre: fila.articulo?.nombreProveedor ?? null, articulos: 1 });
    }
    return proveedores;
};

/**
 * Pone a las filas el proveedor `elegido`. Las de artículos cuyo proveedor por defecto es
 * otro, o que no tienen, lo reciben también si `incluirOtros`; si no, no se importan.
 */
export const aplicarProveedorPegado = (
    filas: FilaResuelta[],
    elegido: { id: string; nombre: string | null },
    incluirOtros: boolean
): FilaResuelta[] =>
    filas.map((fila) => {
        if (fila.error || !fila.articulo) return fila;
        const propio = fila.articulo.proveedorId;
        if (propio === elegido.id || incluirOtros) return { ...fila, proveedor: elegido, excluida: undefined };
        return {
            ...fila,
            proveedor: undefined,
            excluida: propio
                ? `No se incluye: su proveedor por defecto es ${propio}${fila.articulo.nombreProveedor ? ` - ${fila.articulo.nombreProveedor}` : ""}`
                : "No se incluye: no tiene proveedor por defecto",
        };
    });

/**
 * Fusiona las filas válidas del pegado en la rejilla: las referencias que ya
 * están se sobrescriben (tallas ausentes a 0); las nuevas se añaden con el
 * destino de la cabecera. Si la fila trae Delivery Date, esa es la fecha de entrega
 * de la línea (nueva o existente). Las líneas no incluidas en el pegado se mantienen.
 */
export const fusionarPegado = (
    rejilla: LineaPlanProduccion[],
    filas: FilaResuelta[],
    destino: DestinoLineas
): LineaPlanProduccion[] => {
    let resultado = [...rejilla];
    for (const fila of filasValidas(filas)) {
        const articulo = fila.articulo!;
        const indice = resultado.findIndex((l) => mismaReferencia(l.referencia, articulo.referencia));
        if (indice >= 0) {
            const linea = resultado[indice];
            resultado = resultado.map((l, i) =>
                i !== indice
                    ? l
                    : {
                        ...linea,
                        ...(fila.fechaEntrega ? { fechaEntrega: fila.fechaEntrega } : {}),
                        ...(fila.proveedor && !linea.proveedorId
                            ? { proveedorId: fila.proveedor.id, nombreProveedor: fila.proveedor.nombre }
                            : {}),
                        tallas: articulo.tallas.map((t): TallaLinea => ({
                            ...t, cantidad: fila.cantidades[t.talla] ?? 0,
                        })),
                    }
            );
        } else {
            const destinoFila = {
                ...destino,
                ...(fila.fechaEntrega ? { fechaEntrega: fila.fechaEntrega } : {}),
                ...(fila.proveedor ? { proveedorId: fila.proveedor.id, nombreProveedor: fila.proveedor.nombre } : {}),
            };
            resultado.push(lineaDesdeArticulo(articulo, destinoFila, fila.descripcion, fila.cantidades));
        }
    }
    return resultado;
};

/* ------------------------------------------------------------------ */
/* Pedido de proveedor desde la rejilla                                */
/* ------------------------------------------------------------------ */

export interface ResumenPedido {
    lineas: LineaPlanProduccion[];
    proveedor: string;
    almacen: string | null;
    unidades: number;
}

/**
 * Comprueba que las líneas seleccionadas se pueden pedir y lo resume. Las mismas
 * reglas que aplica el servidor: guardadas, de un único proveedor y almacén, sin
 * pedido previo y con alguna cantidad. Lanza un Error con el motivo si no.
 */
export const resumenPedido = (lineas: LineaPlanProduccion[], rejillaSinGuardar = false): ResumenPedido => {
    if (lineas.length === 0) throw new Error("Selecciona las líneas que quieres pedir");
    if (rejillaSinGuardar || lineas.some((l) => !l.id)) {
        throw new Error("Guarda la rejilla antes de crear el pedido");
    }

    const sinProveedor = lineas.filter((l) => !l.proveedorId).map((l) => l.referencia);
    if (sinProveedor.length > 0) throw new Error(`No tienen proveedor: ${sinProveedor.join(", ")}`);

    const proveedores = [...new Set(lineas.map((l) => l.proveedorId))];
    if (proveedores.length > 1) {
        throw new Error(`Las líneas son de varios proveedores: ${proveedores.join(", ")}`);
    }
    const almacenes = [...new Set(lineas.map((l) => l.almacenId ?? "-"))];
    if (almacenes.length > 1) {
        throw new Error(`Las líneas van a varios almacenes: ${almacenes.join(", ")}`);
    }

    const pedidas = lineas.filter((l) => l.pedidoId).map((l) => l.referencia);
    if (pedidas.length > 0) throw new Error(`Ya están en un pedido: ${pedidas.join(", ")}`);

    const unidades = totalGeneral(lineas);
    if (unidades === 0) throw new Error("Las líneas seleccionadas no tienen cantidades");

    const [primera] = lineas;
    return {
        lineas,
        proveedor: primera.nombreProveedor ?? primera.proveedorId ?? "",
        almacen: primera.nombreAlmacen ?? primera.almacenId,
        unidades,
    };
};

/** Líneas de la rejilla cuyas referencias están en `referencias`, en el orden de la rejilla. */
export const lineasDeReferencias = (lineas: LineaPlanProduccion[], referencias: string[]): LineaPlanProduccion[] =>
    lineas.filter((l) => referencias.some((r) => mismaReferencia(l.referencia, r)));

/** Ruta de la ficha de un pedido de proveedor. */
export const urlPedidoProveedor = (pedidoId: string): string =>
    `/compras/pedido?id=${encodeURIComponent(pedidoId)}`;

/** Nombre del fichero de la exportación. */
export const nombreExportacion = (fecha: Date, formato: FormatoExportacion = "xlsx"): string => {
    const dos = (n: number) => String(n).padStart(2, "0");
    return `PropuestaPedido_${fecha.getFullYear()}${dos(fecha.getMonth() + 1)}${dos(fecha.getDate())}.${formato}`;
};

/** Planes a exportar: los marcados o, si no hay ninguno, el activo. */
export const planesAExportar = (seleccionados: string[], activo: string | null | undefined): string[] =>
    seleccionados.length > 0 ? seleccionados : activo ? [activo] : [];

/**
 * La propuesta de pedido es para un único proveedor: varios planes solo se exportan juntos
 * si sus líneas son del mismo. `proveedores` es el número de proveedores distintos de las
 * líneas de esos planes (el del resumen).
 */
export const validarProveedoresExportacion = (ids: string[], proveedores: number): void => {
    if (ids.length > 1 && proveedores > 1) {
        throw new Error(
            `No se pueden exportar planes de distintos proveedores: los ${ids.length} planes`
            + ` seleccionados tienen ${proveedores} proveedores`
        );
    }
};

/** Referencias de la rejilla que aún no tienen pedido de proveedor. */
export const referenciasSinPedido = (rejilla: LineaPlanProduccion[]): string[] =>
    rejilla.filter((l) => !l.pedidoId).map((l) => l.referencia);

/**
 * Filtra los almacenes destino por código, nombre o asignación IDL (sin distinguir
 * mayúsculas ni acentos; varias palabras han de aparecer todas). Mantiene el orden.
 */
export const filtrarAlmacenes = (almacenes: AlmacenDestino[], texto: string): AlmacenDestino[] => {
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    if (palabras.length === 0) return almacenes;
    return almacenes.filter((a) => {
        const campos = normalizar([a.id, a.nombre, a.codigoIdl ?? "", a.nombreIdl ?? ""].join(" "));
        return palabras.every((p) => campos.includes(p));
    });
};

/** Filtra los proveedores por código o nombre (como `filtrarAlmacenes`). Mantiene el orden. */
export const filtrarProveedores = (proveedores: ProveedorPlan[], texto: string): ProveedorPlan[] => {
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    if (palabras.length === 0) return proveedores;
    return proveedores.filter((p) => {
        const campos = normalizar(`${p.id} ${p.nombre}`);
        return palabras.every((palabra) => campos.includes(palabra));
    });
};

/** Filas que se pintan como máximo en las rejillas de selección; el resto, buscando. */
export const MAXIMO_FILAS_SELECTOR = 200;

/** Planes que se pueden exportar a la vez en un Excel o PDF (el servidor también lo comprueba). */
export const MAXIMO_PLANES_EXPORTAR = 20;

export const textoExportar = (seleccionados: number, formato: FormatoExportacion = "xlsx"): string => {
    const texto = formato === "pdf" ? "Exportar PDF" : "Exportar Excel";
    if (seleccionados > MAXIMO_PLANES_EXPORTAR) {
        return `${texto} (${seleccionados}: máximo ${MAXIMO_PLANES_EXPORTAR})`;
    }
    return seleccionados > 0 ? `${texto} (${seleccionados})` : texto;
};

/** Orden del listado de planes: abiertos primero, luego por fecha descendente y código. */
export const ORDEN_PLANES = ["estado", "ASC", "fecha", "DESC", "id", "ASC"];

/** Separador de los proveedores de un plan en el listado (los nombres pueden tener comas). */
const SEPARADOR_PROVEEDORES = " | ";

const proveedoresDe = (texto: string | null): string[] =>
    texto ? texto.split(SEPARADOR_PROVEEDORES) : [];

/** Los `maximo` primeros proveedores separados por comas, con "..." si hay más. */
export const abreviarProveedores = (texto: string | null, maximo: number): string => {
    const proveedores = proveedoresDe(texto);
    const visibles = proveedores.slice(0, maximo).join(", ");
    return proveedores.length > maximo ? `${visibles}...` : visibles;
};

/** Todos los proveedores, uno por línea. */
export const listaProveedores = (texto: string | null): string => proveedoresDe(texto).join("\n");

/** Columnas del listado de planes que no ordena el servidor (se calculan aparte). */
const COLUMNAS_SIN_ORDEN = ["pedidos"];

/** El criteria con el orden anterior si se ha pedido ordenar por una columna que el servidor no ordena. */
export const ordenSoloPorColumnasDelServidor = (criteria: Criteria, anterior: Criteria): Criteria =>
    COLUMNAS_SIN_ORDEN.includes(String(criteria.orden?.[0] ?? ""))
        ? { ...criteria, orden: anterior.orden }
        : criteria;

/** Porcentaje entero de `parte` sobre `total` para el resumen ("—" si no hay total). */
export const porcentajeResumen = (parte: number, total: number): string =>
    total > 0 ? `${Math.round((parte / total) * 100)} %` : "—";

/** De qué planes es el resumen: los seleccionados, si hay, o los del filtro del listado. */
export const ambitoResumen = (seleccionados: number): string =>
    seleccionados > 0
        ? `${seleccionados} ${seleccionados === 1 ? "plan seleccionado" : "planes seleccionados"}`
        : "Planes según los filtros aplicados";
