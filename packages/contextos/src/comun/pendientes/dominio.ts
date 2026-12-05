import { puede } from "@olula/lib/dominio.ts";
import {
    EnlaceVinculo,
    FestivoAgenda,
    FuentePendientes,
    GrupoPendientes,
    Pendiente,
    VinculoPendiente,
    VistaAgenda,
} from "./diseño.ts";

// ---------------------------------------------------------------------------
// Fechas (strings YYYY-MM-DD; la aritmética va en UTC para no depender de la zona)
// ---------------------------------------------------------------------------

/** La parte de fecha de un ISO (fecha o fecha-hora). */
export const fechaDe = (iso: string | null | undefined): string | null =>
    iso ? iso.slice(0, 10) : null;

const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** Hoy en la zona del usuario, como YYYY-MM-DD. */
export const hoyISO = (ahora: Date = new Date()): string =>
    `${ahora.getFullYear()}-${dosDigitos(ahora.getMonth() + 1)}-${dosDigitos(ahora.getDate())}`;

const aUTC = (fecha: string): Date => {
    const [a, m, d] = fecha.split("-").map(Number);
    return new Date(Date.UTC(a, m - 1, d));
};

const deUTC = (d: Date): string =>
    `${d.getUTCFullYear()}-${dosDigitos(d.getUTCMonth() + 1)}-${dosDigitos(d.getUTCDate())}`;

export const sumarDias = (fecha: string, dias: number): string => {
    const d = aUTC(fecha);
    d.setUTCDate(d.getUTCDate() + dias);
    return deUTC(d);
};

/** Mueve meses y deja el día 1 (la agenda mensual navega por meses enteros). */
export const sumarMeses = (fecha: string, meses: number): string => {
    const d = aUTC(fecha);
    return deUTC(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + meses, 1)));
};

/** Lunes de la semana de la fecha. */
export const inicioSemana = (fecha: string): string => {
    const diaSemana = (aUTC(fecha).getUTCDay() + 6) % 7; // lunes = 0
    return sumarDias(fecha, -diaSemana);
};

export const primerDiaMes = (fecha: string): string => `${fecha.slice(0, 7)}-01`;

export const ultimoDiaMes = (fecha: string): string =>
    sumarDias(sumarMeses(fecha, 1), -1);

export const mismoMes = (a: string, b: string): boolean => a.slice(0, 7) === b.slice(0, 7);

export const diasDelRango = (desde: string, hasta: string): string[] => {
    const dias: string[] = [];
    for (let d = desde; d <= hasta; d = sumarDias(d, 1)) dias.push(d);
    return dias;
};

/**
 * Rango que pinta la agenda: la semana (lunes a domingo) o la cuadrícula del mes completa
 * (de la semana del día 1 a la del último día, con días de los meses contiguos).
 */
export const rangoAgenda = (vista: VistaAgenda, ancla: string): { desde: string; hasta: string } => {
    if (vista === "semana") {
        const desde = inicioSemana(ancla);
        return { desde, hasta: sumarDias(desde, 6) };
    }
    const desde = inicioSemana(primerDiaMes(ancla));
    const hasta = sumarDias(inicioSemana(ultimoDiaMes(ancla)), 6);
    return { desde, hasta };
};

/** Mueve el ancla de la agenda una semana o un mes (sentido: -1 anterior, 1 siguiente). */
export const moverAncla = (vista: VistaAgenda, ancla: string, sentido: -1 | 1): string =>
    vista === "semana" ? sumarDias(ancla, 7 * sentido) : sumarMeses(ancla, sentido);

// ---------------------------------------------------------------------------
// Pendientes
// ---------------------------------------------------------------------------

/**
 * Vencido: su fecha (o la de fin, si es un periodo) ya pasó. Sin fecha nunca lo está.
 * `hoy` es YYYY-MM-DD.
 */
export const estaVencido = (pendiente: Pendiente, hoy: string): boolean => {
    if (pendiente.estado === "hecha") return false;
    const limite = fechaDe(pendiente.fechaFin ?? pendiente.fecha);
    return limite !== null && limite < hoy;
};

export const esDeGrupo = (pendiente: Pendiente): boolean => pendiente.responsable.tipo === "grupo";

/** Agrupa por origen conservando el orden en que aparece cada uno (la lista ya viene ordenada). */
export const agruparPorOrigen = (
    pendientes: Pendiente[],
    fuentes: FuentePendientes[] = [],
): GrupoPendientes[] => {
    const grupos = new Map<string, GrupoPendientes>();
    for (const p of pendientes) {
        let grupo = grupos.get(p.origen);
        if (!grupo) {
            grupo = {
                origen: p.origen,
                descripcion: fuentes.find((f) => f.origen === p.origen)?.descripcion ?? p.origen,
                pendientes: [],
            };
            grupos.set(p.origen, grupo);
        }
        grupo.pendientes.push(p);
    }
    return [...grupos.values()];
};

/** Los pendientes cuyo periodo (`fecha`..`fechaFin`) toca el día. */
export const pendientesDelDia = (pendientes: Pendiente[], dia: string): Pendiente[] =>
    pendientes.filter((p) => {
        const inicio = fechaDe(p.fecha);
        if (inicio === null) return false;
        const fin = fechaDe(p.fechaFin) ?? inicio;
        return inicio <= dia && dia <= (fin < inicio ? inicio : fin);
    });

export const festivosDelDia = (festivos: FestivoAgenda[], dia: string): FestivoAgenda[] =>
    festivos.filter((f) => fechaDe(f.fecha) === dia);

/** Hora (HH:MM) de un ISO con hora; null si es de todo el día. */
export const horaDe = (iso: string | null): string | null => {
    if (!iso || iso.length < 16) return null;
    const hora = iso.slice(11, 16);
    return hora === "00:00" && iso.length === 16 ? null : hora;
};

// ---------------------------------------------------------------------------
// Rutas
// ---------------------------------------------------------------------------

/** Pantalla de cada origen. `abrePorId`: el listado admite `?id=` (abre su detalle). */
const PANTALLA_ORIGEN: Record<string, { ruta: string; abrePorId: boolean }> = {
    "comun.hitl_cola": { ruta: "/comun/hitl-cola", abrePorId: false },
    "comun.tarea": { ruta: "/comun/tarea", abrePorId: true },
    "crm.accion": { ruta: "/crm/accion", abrePorId: true },
};

/** Pantalla de cada recurso vinculable; todas abren el detalle con `?id=`. */
const RUTA_RECURSO: Record<string, string> = {
    "comun.tarea": "/comun/tarea",
    "ventas.cliente": "/ventas/cliente",
    "ventas.presupuesto": "/ventas/presupuesto",
    "ventas.pedido": "/ventas/pedido",
    "ventas.albaran": "/ventas/albaran",
    "ventas.factura": "/ventas/factura",
    "ventas.articulo": "/ventas/articulo",
    "compras.proveedor": "/compras/proveedor",
    "compras.pedido": "/compras/pedido",
    "compras.albaran": "/compras/albaran",
    "compras.factura": "/compras/factura",
    "crm.oportunidad_venta": "/crm/oportunidadventa",
    "crm.cliente": "/crm/cliente",
    "crm.contacto": "/crm/contacto",
    "crm.accion": "/crm/accion",
    "crm.lead": "/crm/lead",
    "crm.incidencia": "/crm/incidencia",
    "proyectos.proyecto": "/proyectos/proyecto",
};

const conId = (ruta: string, id: string) => `${ruta}?id=${encodeURIComponent(id)}`;

/** A dónde lleva el pendiente según su origen; null si no se conoce la pantalla. */
export const rutaPendiente = (pendiente: Pendiente): string | null => {
    const pantalla = PANTALLA_ORIGEN[pendiente.origen];
    if (!pantalla) return null;
    return pantalla.abrePorId ? conId(pantalla.ruta, pendiente.origenId) : pantalla.ruta;
};

/** A dónde lleva un recurso vinculado; null si no se conoce su pantalla. */
export const rutaRecurso = (recurso: string, id: string): string | null => {
    const ruta = RUTA_RECURSO[recurso];
    return ruta ? conId(ruta, id) : null;
};

/** Regla que da acceso a leer el recurso (la que usan los menús: `<recurso>.leer`). */
export const reglaRecurso = (recurso: string): string => `${recurso}.leer`;

/**
 * Enlace del vínculo de un pendiente. Habilitado solo si se sabe abrir y el usuario puede
 * leer el recurso (si no, el listado de destino le negaría el acceso).
 */
export const enlaceVinculo = (
    vinculo: VinculoPendiente,
    puedeLeer: (regla: string) => boolean = puede,
): EnlaceVinculo => {
    const ruta = rutaRecurso(vinculo.recurso, vinculo.id);
    return {
        ruta,
        habilitado: ruta !== null && puedeLeer(reglaRecurso(vinculo.recurso)),
        texto: vinculo.descripcion || vinculo.id,
    };
};
