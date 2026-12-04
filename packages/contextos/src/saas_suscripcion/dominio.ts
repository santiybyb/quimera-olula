import { ERR_IBAN_NO_VALIDO, ibanValido } from "@olula/lib/iban.ts";
import { formatearMoneda, formatearNumero, MetaModelo } from "@olula/lib/dominio.ts";
import { AccionError, ErrorLimite } from "@olula/lib/errores_limite.ts";
import {
    AvisoSuscripcion, Catalogo, CategoriaModulo, Cuota, DerechoLimite, EstadoModuloEmpresa, EstadoSuscripcionSaas,
    ExtraCatalogo, Factura, FichaModuloEmpresa, MiSuscripcion, ModuloCatalogo, NuevoMandato, Objetivo, Periodicidad,
    PlanCatalogo, PrecioPeriodo, Presupuesto, RecomendacionModulo, Suscripcion, SuscripcionWhoami, Exceso, LimitePlan,
} from "./diseño.ts";
import { tSuscripcion } from "#/saas_suscripcion/i18n/index.ts";

export const PLAN_LEGADO = "legado";
export const RUTA_SUSCRIPCION = "/ajustes/suscripcion";
export const REGLA_SUSCRIPCION = "saas.suscripcion";
export const PLAN_POR_DEFECTO = "pro";
export const MAX_UNIDADES_EXTRA = 99;
/** A partir de este porcentaje de uso la barra avisa de que se está llegando al límite. */
export const UMBRAL_USO_ALTO = 80;

// ---------------------------------------------------------------- formato

/** "2026-12-11" -> "11/12/2026" (sin pasar por Date, para no depender de la zona horaria). */
export const fechaCorta = (iso?: string | null): string => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso ?? "");
};

export const importeEuros = (importe: string | number): string => formatearMoneda(importe, "EUR");

export const textoPeriodicidad = (p: Periodicidad): string => (p === "mensual" ? tSuscripcion("comun.mes") : tSuscripcion("comun.anio"));

/** "mensual" / "anual" en el idioma activo (el valor guardado no cambia). */
export const textoNombrePeriodicidad = (p: Periodicidad): string =>
    p === "mensual" ? tSuscripcion("comun.mensual") : p === "anual" ? tSuscripcion("comun.anual") : p;

/** "99,00 €/mes" */
export const textoImportePeriodo = (importe: string | number, p: Periodicidad): string =>
    `${importeEuros(importe)}/${textoPeriodicidad(p)}`;

export const textoCuota = (cuota: Cuota): string => textoImportePeriodo(cuota.total, cuota.periodicidad);

/** Ahorro anual frente a pagar doce meses, en euros; 0 si no compensa. */
export const ahorroAnual = (precio: PrecioPeriodo): number => {
    const ahorro = Number(precio.mensual) * 12 - Number(precio.anual);
    return ahorro > 0.005 ? Math.round(ahorro * 100) / 100 : 0;
};

// ---------------------------------------------------------------- estado

export type VarianteEtiqueta = "exito" | "error" | "advertencia" | "primario" | "neutro" | "gris";

export const estadoVisible = (s: Suscripcion): { texto: string; variante: VarianteEtiqueta } => {
    if (s.estado === "finalizada") return { texto: tSuscripcion("comun.finalizada"), variante: "gris" };
    if (s.estado === "impagada") return { texto: tSuscripcion("comun.pagoPendiente"), variante: "error" };
    if (s.estado === "solo_lectura") return { texto: tSuscripcion("comun.soloLectura"), variante: "error" };
    if (s.cancelarAlFin) return { texto: tSuscripcion("comun.canceladaHasta", { fecha: fechaCorta(s.finPeriodo) }), variante: "advertencia" };
    if (s.estado === "prueba") {
        return { texto: s.finPrueba ? tSuscripcion("comun.enPruebaHasta", { fecha: fechaCorta(s.finPrueba) }) : tSuscripcion("comun.enPrueba"), variante: "primario" };
    }
    return { texto: tSuscripcion("comun.activa"), variante: "exito" };
};

export const esLegado = (s: Suscripcion): boolean => s.planId === PLAN_LEGADO;

const ESTADOS_VIVOS: EstadoSuscripcionSaas[] = ["prueba", "activa", "impagada", "solo_lectura"];

export const puedeCancelar = (s: Suscripcion): boolean =>
    !esLegado(s) && !s.cancelarAlFin && ESTADOS_VIVOS.includes(s.estado);

export const puedeReanudar = (s: Suscripcion): boolean =>
    s.cancelarAlFin && ESTADOS_VIVOS.includes(s.estado);

export const necesitaMetodoPago = (s: Suscripcion): boolean =>
    !s.tieneMetodoPago && s.estado !== "finalizada";

export const textoCambioProgramado = (s: Suscripcion, catalogo: Catalogo | null): string | null => {
    if (!s.cambioProgramado) return null;
    const plan = catalogo?.planes.find((p) => p.id === s.cambioProgramado!.planId);
    const nombre = plan?.nombre ?? s.cambioProgramado.planId;
    return tSuscripcion("comun.cambioProgramado", {
        fecha: fechaCorta(s.finPeriodo), plan: nombre, periodicidad: textoNombrePeriodicidad(s.cambioProgramado.periodicidad),
    });
};

// ---------------------------------------------------------------- uso de límites

export type NivelUso = "normal" | "alto" | "excedido";

export interface UsoLimite {
    id: string;
    nombre: string;
    /** 0-100 (acotado); null si el límite es ilimitado. */
    porcentaje: number | null;
    nivel: NivelUso;
    texto: string;
}

export const usoLimite = (l: DerechoLimite): UsoLimite => {
    const unidad = l.tipo === "consumo_mensual" ? tSuscripcion("comun.unidadEsteMes", { unidad: l.unidad }) : l.unidad;
    if (l.valor === null) {
        return { id: l.id, nombre: l.nombre, porcentaje: null, nivel: "normal", texto: tSuscripcion("comun.usoIlimitado", { uso: formatearNumero(l.uso), unidad }) };
    }
    if (l.valor === 0) {
        return {
            id: l.id, nombre: l.nombre, porcentaje: l.uso > 0 ? 100 : 0,
            nivel: l.uso > 0 ? "excedido" : "normal",
            texto: l.uso > 0 ? tSuscripcion("comun.usoNoIncluido", { uso: formatearNumero(l.uso), unidad }) : tSuscripcion("comun.noIncluidoEnTuPlan"),
        };
    }
    const real = (l.uso / l.valor) * 100;
    const nivel: NivelUso = l.uso > l.valor ? "excedido" : real >= UMBRAL_USO_ALTO ? "alto" : "normal";
    return {
        id: l.id, nombre: l.nombre, porcentaje: Math.min(100, Math.round(real)), nivel,
        texto: tSuscripcion("comun.usoDe", { uso: formatearNumero(l.uso), valor: formatearNumero(l.valor), unidad }),
    };
};

// ---------------------------------------------------------------- objetivo

export const normalizarObjetivo = (o: Objetivo): Objetivo => ({
    planId: o.planId,
    periodicidad: o.periodicidad,
    modulos: [...new Set(o.modulos)].sort(),
    extras: Object.fromEntries(
        Object.entries(o.extras).filter(([, cantidad]) => cantidad > 0).sort(([a], [b]) => a.localeCompare(b)),
    ),
});

export const claveObjetivo = (o: Objetivo): string => JSON.stringify(normalizarObjetivo(o));

export const objetivosIguales = (a: Objetivo, b: Objetivo): boolean => claveObjetivo(a) === claveObjetivo(b);

export const objetivoDeSuscripcion = (s: Suscripcion): Objetivo =>
    normalizarObjetivo({ planId: s.planId, periodicidad: s.periodicidad, modulos: s.modulos, extras: s.extras });

export const precioEn = (precio: PrecioPeriodo, p: Periodicidad): string => precio[p];

/** Módulos presentes con el plan y los extras elegidos: los incluidos más los marcados. */
export const modulosPresentes = (plan: PlanCatalogo, objetivo: Objetivo): Set<string> =>
    new Set([
        ...plan.modulos.filter((m) => m.modo === "incluido").map((m) => m.moduloId),
        ...objetivo.modulos,
    ]);

export interface ModuloOfrecido {
    id: string;
    nombre: string;
    descripcion: string;
    dependeDe: string[];
    precio: string;
}

/** Módulos que el plan vende como extra, con su precio en la periodicidad elegida. */
export const modulosExtraOfrecidos = (
    plan: PlanCatalogo, catalogo: Catalogo, periodicidad: Periodicidad,
): ModuloOfrecido[] => {
    const lista: [number, ModuloOfrecido][] = [];
    for (const mp of plan.modulos) {
        if (mp.modo !== "extra") continue;
        const m = catalogo.modulos.find((x) => x.id === mp.moduloId);
        if (!m) continue;
        lista.push([m.orden, {
            id: m.id, nombre: m.nombre, descripcion: m.descripcion, dependeDe: m.dependeDe,
            precio: precioEn(mp.precio ?? m.precio, periodicidad),
        }]);
    }
    return lista.sort((a, b) => a[0] - b[0]).map(([, m]) => m);
};

const nombreModulo = (catalogo: Catalogo, id: string): string =>
    catalogo.modulos.find((m) => m.id === id)?.nombre ?? id;

const listaConY = (nombres: string[]): string =>
    nombres.length <= 1 ? (nombres[0] ?? "") : tSuscripcion("comun.listaY", { lista: nombres.slice(0, -1).join(", "), ultimo: nombres[nombres.length - 1] });

/** Por qué no se puede marcar un módulo (le faltan los módulos de los que depende); null si se puede. */
export const motivoModuloBloqueado = (
    modulo: ModuloOfrecido | ModuloCatalogo, presentes: Set<string>, catalogo: Catalogo,
): string | null => {
    const faltan = modulo.dependeDe.filter((id) => !presentes.has(id));
    return faltan.length ? tSuscripcion("comun.necesita", { modulos: listaConY(faltan.map((id) => nombreModulo(catalogo, id))) }) : null;
};

/** Quita los módulos extra a los que ya les falta alguno de los que dependen (en cascada). */
const podarModulos = (plan: PlanCatalogo, catalogo: Catalogo, modulos: string[]): string[] => {
    let actuales = [...modulos];
    const incluidos = plan.modulos.filter((m) => m.modo === "incluido").map((m) => m.moduloId);
    for (;;) {
        const presentes = new Set([...incluidos, ...actuales]);
        const validos = actuales.filter((id) => {
            const m = catalogo.modulos.find((x) => x.id === id);
            return !m || m.dependeDe.every((d) => presentes.has(d));
        });
        if (validos.length === actuales.length) return actuales;
        actuales = validos;
    }
};

/** Extras con cantidad que se pueden ofrecer: ampliables en el plan y con su módulo presente. */
export const extrasOfrecidos = (
    plan: PlanCatalogo, catalogo: Catalogo, objetivo: Objetivo,
): ExtraCatalogo[] => {
    const presentes = modulosPresentes(plan, objetivo);
    return catalogo.extras
        .filter((e) => {
            if (!e.limiteId) return false;
            const limite: LimitePlan | undefined = plan.limites.find((l) => l.limiteId === e.limiteId);
            if (!limite || !limite.ampliable || limite.valor === null) return false;
            return !e.requiereModulo || presentes.has(e.requiereModulo);
        })
        .sort((a, b) => a.orden - b.orden);
};

const ajustarExtras = (plan: PlanCatalogo, catalogo: Catalogo, objetivo: Objetivo): Objetivo => {
    const ofrecidos = new Set(extrasOfrecidos(plan, catalogo, objetivo).map((e) => e.id));
    return {
        ...objetivo,
        extras: Object.fromEntries(Object.entries(objetivo.extras).filter(([id, c]) => c > 0 && ofrecidos.has(id))),
    };
};

/** Pasa a otro plan conservando lo que sigue teniendo sentido (módulos extra y extras compatibles). */
export const objetivoConPlan = (objetivo: Objetivo, plan: PlanCatalogo, catalogo: Catalogo): Objetivo => {
    const sigueSiendoExtra = objetivo.modulos.filter(
        (id) => plan.modulos.find((m) => m.moduloId === id)?.modo === "extra",
    );
    const base: Objetivo = {
        ...objetivo, planId: plan.id, modulos: podarModulos(plan, catalogo, sigueSiendoExtra),
    };
    return normalizarObjetivo(ajustarExtras(plan, catalogo, base));
};

export const objetivoConModulo = (
    objetivo: Objetivo, moduloId: string, marcado: boolean, plan: PlanCatalogo, catalogo: Catalogo,
): Objetivo => {
    const modulos = marcado
        ? [...new Set([...objetivo.modulos, moduloId])]
        : objetivo.modulos.filter((id) => id !== moduloId);
    const base: Objetivo = { ...objetivo, modulos: podarModulos(plan, catalogo, modulos) };
    return normalizarObjetivo(ajustarExtras(plan, catalogo, base));
};

export const objetivoConExtra = (objetivo: Objetivo, extraId: string, cantidad: number): Objetivo => {
    const c = Math.max(0, Math.min(MAX_UNIDADES_EXTRA, Math.floor(Number.isFinite(cantidad) ? cantidad : 0)));
    return normalizarObjetivo({ ...objetivo, extras: { ...objetivo.extras, [extraId]: c } });
};

export const objetivoConPeriodicidad = (objetivo: Objetivo, periodicidad: Periodicidad): Objetivo =>
    ({ ...objetivo, periodicidad });

// ---------------------------------------------------------------- presupuesto

export const textoEfecto = (p: Presupuesto): string => {
    if (p.efecto === "fin_periodo") {
        return tSuscripcion("comun.efectoFinPeriodo", { fecha: fechaCorta(p.fechaEfecto) });
    }
    return Number(p.prorrateo) > 0
        ? tSuscripcion("comun.efectoProrrateo", { importe: importeEuros(p.prorrateo) })
        : tSuscripcion("comun.efectoSinCargo");
};

export const textoExceso = (e: Exceso, nombrePlan: string, limite?: DerechoLimite): string => {
    const unidad = limite?.unidad ?? e.nombre.toLowerCase();
    if (limite?.tipo === "consumo_mensual") {
        return tSuscripcion("comun.excesoMensual", {
            uso: formatearNumero(e.uso), unidad, plan: nombrePlan, limite: formatearNumero(e.limite),
        });
    }
    return tSuscripcion("comun.exceso", {
        uso: formatearNumero(e.uso), unidad, plan: nombrePlan, limite: formatearNumero(e.limite),
        sobran: formatearNumero(e.uso - e.limite),
    });
};

/** Se puede confirmar si el presupuesto es de lo que hay en pantalla, es aplicable y supone un cambio. */
export const puedeConfirmarCambio = (
    p: Presupuesto | null, objetivo: Objetivo, actual: Objetivo,
): boolean =>
    p !== null
    && p.aplicable
    && p.excesos.length === 0
    && objetivosIguales(p.objetivo, objetivo)
    && !objetivosIguales(objetivo, actual);

// ---------------------------------------------------------------- planes (comparador y registro)

export const ordenarPlanes = (planes: PlanCatalogo[]): PlanCatalogo[] =>
    [...planes].sort((a, b) => a.orden - b.orden);

export const planPorDefecto = (planes: PlanCatalogo[]): PlanCatalogo | null =>
    planes.find((p) => p.id === PLAN_POR_DEFECTO) ?? planes.find((p) => p.destacado) ?? ordenarPlanes(planes)[0] ?? null;

/** "4 usuarios", "300 consultas al mes", "Llamadas por API y MCP ilimitadas"; null si el plan no lo incluye. */
export const textoLimitePlan = (limite: LimitePlan, catalogo: Catalogo): string | null => {
    const def = catalogo.limites.find((l) => l.id === limite.limiteId);
    if (!def) return null;
    if (limite.valor === null) return tSuscripcion("comun.limiteIlimitado", { nombre: def.nombre });
    if (limite.valor === 0) return null;
    return def.tipo === "consumo_mensual"
        ? tSuscripcion("comun.limiteAlMes", { valor: formatearNumero(limite.valor), unidad: def.unidad })
        : `${formatearNumero(limite.valor)} ${def.unidad}`;
};

export const limitesDePlan = (plan: PlanCatalogo, catalogo: Catalogo): string[] =>
    [...plan.limites]
        .sort((a, b) =>
            (catalogo.limites.find((l) => l.id === a.limiteId)?.orden ?? 0)
            - (catalogo.limites.find((l) => l.id === b.limiteId)?.orden ?? 0))
        .map((l) => textoLimitePlan(l, catalogo))
        .filter((t): t is string => t !== null);

export const modulosDePlan = (
    plan: PlanCatalogo, catalogo: Catalogo, modo: "incluido" | "extra",
): string[] =>
    plan.modulos
        .filter((m) => m.modo === modo)
        .map((m) => catalogo.modulos.find((x) => x.id === m.moduloId))
        .filter((m): m is ModuloCatalogo => m !== undefined)
        .sort((a, b) => a.orden - b.orden)
        .map((m) => m.nombre);

export const textoPrueba = (plan: PlanCatalogo | null): string =>
    plan && plan.diasPrueba > 0 ? tSuscripcion("comun.diasGratis", { dias: plan.diasPrueba }) : "";

export const textoPrecioPlan = (plan: PlanCatalogo, p: Periodicidad): string =>
    textoImportePeriodo(plan.precio[p], p);

// ---------------------------------------------------------------- pago

export const urlsRetornoPago = (origin: string): { ok: string; cancelado: string } => ({
    ok: `${origin}${RUTA_SUSCRIPCION}?pago=ok`,
    cancelado: `${origin}${RUTA_SUSCRIPCION}?pago=cancelado`,
});

export const resultadoPagoDeUrl = (search: string): "ok" | "cancelado" | null => {
    const pago = new URLSearchParams(search).get("pago");
    return pago === "ok" || pago === "cancelado" ? pago : null;
};

export const nuevoMandatoInicial: NuevoMandato = { titular: "", iban: "" };

export const metaNuevoMandato: MetaModelo<NuevoMandato> = {
    campos: {
        titular: { requerido: true, validacion: (m) => m.titular.trim().length > 0 },
        iban: { requerido: true, validacion: (m) => ibanValido(m.iban) || ERR_IBAN_NO_VALIDO },
    },
};

// ---------------------------------------------------------------- facturas

export const estadoFactura = (f: Factura): { texto: string; variante: VarianteEtiqueta } => {
    switch (f.estado) {
        case "pagada": return { texto: tSuscripcion("comun.facturaPagada"), variante: "exito" };
        case "pendiente": return { texto: tSuscripcion("comun.facturaPendiente"), variante: "advertencia" };
        case "devuelta": return { texto: tSuscripcion("comun.facturaDevuelta"), variante: "error" };
        case "fallida": return { texto: tSuscripcion("comun.facturaFallida"), variante: "error" };
        case "anulada": return { texto: tSuscripcion("comun.facturaAnulada"), variante: "gris" };
        default: return { texto: f.estado ? f.estado.charAt(0).toUpperCase() + f.estado.slice(1) : "—", variante: "neutro" };
    }
};

export const periodoFactura = (f: Factura): string =>
    `${fechaCorta(f.periodoDesde)} - ${fechaCorta(f.periodoHasta)}`;

/** Total con IVA: lo que dice la API (`total` ya lo incluye). */
export const totalFactura = (f: Factura): string => importeEuros(f.total);

// ---------------------------------------------------------------- aviso global (whoami)

export const leerSuscripcionWhoami = (raw: string | null): SuscripcionWhoami | null => {
    if (!raw) return null;
    try {
        const s = (JSON.parse(raw) as { saas?: { suscripcion?: Record<string, unknown> | null } | null })
            .saas?.suscripcion;
        if (!s) return null;
        return {
            planId: String(s.plan_id ?? ""),
            plan: String(s.plan ?? ""),
            estado: s.estado as EstadoSuscripcionSaas,
            finPrueba: (s.fin_prueba as string | null) ?? null,
            finPeriodo: (s.fin_periodo as string | null) ?? null,
            cancelarAlFin: Boolean(s.cancelar_al_fin),
            tieneMetodoPago: Boolean(s.tiene_metodo_pago),
        };
    } catch {
        return null;
    }
};

export const avisoSuscripcion = (s: SuscripcionWhoami | null): AvisoSuscripcion | null => {
    if (!s) return null;
    if (s.estado === "impagada") {
        return {
            variante: "error",
            mensaje: tSuscripcion("comun.avisoImpagada"),
            accion: tSuscripcion("comun.resolverPago"),
        };
    }
    if (s.estado === "solo_lectura") {
        return {
            variante: "error",
            mensaje: tSuscripcion("comun.avisoSoloLectura"),
            accion: tSuscripcion("comun.verMiSuscripcion"),
        };
    }
    if (s.estado === "finalizada") {
        return { variante: "error", mensaje: tSuscripcion("comun.avisoFinalizada"), accion: tSuscripcion("comun.verMiSuscripcion") };
    }
    if (s.cancelarAlFin) {
        return {
            variante: "advertencia",
            mensaje: s.finPeriodo
                ? tSuscripcion("comun.avisoCanceladaHasta", { fecha: fechaCorta(s.finPeriodo) })
                : tSuscripcion("comun.avisoCancelada"),
            accion: tSuscripcion("comun.reanudarSuscripcion"),
        };
    }
    if (s.estado === "prueba" && !s.tieneMetodoPago) {
        return {
            variante: "info",
            mensaje: s.finPrueba
                ? tSuscripcion("comun.avisoPruebaHasta", { fecha: fechaCorta(s.finPrueba) })
                : tSuscripcion("comun.avisoPrueba"),
            accion: tSuscripcion("comun.anadirMetodoPago"),
        };
    }
    return null;
};

// ---------------------------------------------------------------- errores de límites

/** Qué se ofrece junto a un error de límite: enlace a la suscripción o remitir al administrador. */
export const accionErrorSuscripcion = (_error: ErrorLimite, puedeVerSuscripcion: boolean): AccionError =>
    puedeVerSuscripcion
        ? { texto: tSuscripcion("comun.verMiSuscripcion"), url: RUTA_SUSCRIPCION }
        : { texto: tSuscripcion("comun.pideAdministradorSuscripcion") };

// ---------------------------------------------------------------- módulos disponibles

export const RUTA_MODULOS = "/ajustes/modulos";

export const etiquetaEstadoModulo: Record<EstadoModuloEmpresa, string> = {
    get activo() { return tSuscripcion("comun.estadoActivo"); },
    get disponible() { return tSuscripcion("comun.estadoDisponible"); },
    get otro_plan() { return tSuscripcion("comun.estadoOtroPlan"); },
    get no_disponible() { return tSuscripcion("comun.estadoNoDisponible"); },
};

export const etiquetaCategoriaModulo: Record<CategoriaModulo, string> = {
    get contexto() { return tSuscripcion("comun.categoriaContexto"); },
    get plugin() { return tSuscripcion("comun.categoriaPlugin"); },
    get servicio() { return tSuscripcion("comun.categoriaServicio"); },
};

const precioModuloEnPlan = (plan: PlanCatalogo, modulo: ModuloCatalogo): PrecioPeriodo | null => {
    const mp = plan.modulos.find((m) => m.moduloId === modulo.id);
    return mp?.modo === "extra" ? mp.precio ?? modulo.precio : null;
};

/** Plan público, distinto del actual, más barato (al mes) que incluye u ofrece el módulo. */
const planAlternativo = (catalogo: Catalogo, planActualId: string, moduloId: string): PlanCatalogo | null =>
    ordenarPlanes(catalogo.planes)
        .filter((p) => p.id !== planActualId
            && p.modulos.some((m) => m.moduloId === moduloId && m.modo !== "no_disponible"))
        .sort((a, b) => Number(a.precio.mensual) - Number(b.precio.mensual))[0] ?? null;

/** Módulos de los que depende que no están y no se pueden añadir como extra en el plan. */
const dependenciasImposibles = (plan: PlanCatalogo, modulo: ModuloCatalogo, presentes: Set<string>, catalogo: Catalogo): string[] =>
    modulo.dependeDe
        .filter((id) => !presentes.has(id) && plan.modulos.find((m) => m.moduloId === id)?.modo !== "extra")
        .map((id) => nombreModulo(catalogo, id));

export const fichaModuloEmpresa = (mi: MiSuscripcion, catalogo: Catalogo, modulo: ModuloCatalogo): FichaModuloEmpresa => {
    const base = { modulo, origen: null, precio: null, planAlternativo: null, faltan: [] };
    const derecho = mi.derechos.modulos.find((m) => m.id === modulo.id);
    if (derecho) return { ...base, estado: "activo", origen: derecho.origen };
    const plan = mi.plan;
    if (plan && mi.suscripcion) {
        const precio = precioModuloEnPlan(plan, modulo);
        if (precio) {
            const presentes = modulosPresentes(plan, objetivoDeSuscripcion(mi.suscripcion));
            return { ...base, estado: "disponible", precio, faltan: dependenciasImposibles(plan, modulo, presentes, catalogo) };
        }
    }
    const alternativo = planAlternativo(catalogo, plan?.id ?? "", modulo.id);
    if (alternativo) {
        return { ...base, estado: "otro_plan", planAlternativo: alternativo, precio: precioModuloEnPlan(alternativo, modulo) };
    }
    return { ...base, estado: "no_disponible" };
};

/** Una ficha por módulo público del catálogo, en el orden del catálogo. */
export const fichasModulos = (mi: MiSuscripcion, catalogo: Catalogo): FichaModuloEmpresa[] =>
    [...catalogo.modulos].sort((a, b) => a.orden - b.orden).map((m) => fichaModuloEmpresa(mi, catalogo, m));

/**
 * Lo que hay que contratar para tener el módulo: en el plan actual, el módulo y las
 * dependencias que también se venden como extra; en otro plan, el cambio de plan (y el
 * módulo si allí es extra). null si ya lo tiene, no se puede o le faltan dependencias.
 */
export const objetivoParaModulo = (mi: MiSuscripcion, catalogo: Catalogo, ficha: FichaModuloEmpresa): Objetivo | null => {
    if (!mi.suscripcion) return null;
    const actual = objetivoDeSuscripcion(mi.suscripcion);
    const conModulo = (objetivo: Objetivo, plan: PlanCatalogo): Objetivo | null => {
        const presentes = modulosPresentes(plan, objetivo);
        if (presentes.has(ficha.modulo.id)) return objetivo;
        if (dependenciasImposibles(plan, ficha.modulo, presentes, catalogo).length) return null;
        const añadir = [...ficha.modulo.dependeDe.filter((id) => !presentes.has(id)), ficha.modulo.id];
        return normalizarObjetivo({ ...objetivo, modulos: [...objetivo.modulos, ...añadir] });
    };
    if (ficha.estado === "disponible" && mi.plan) return conModulo(actual, mi.plan);
    if (ficha.estado === "otro_plan" && ficha.planAlternativo) {
        return conModulo(objetivoConPlan(actual, ficha.planAlternativo, catalogo), ficha.planAlternativo);
    }
    return null;
};

/** Texto comparable para el buscador: minúsculas y sin tildes. */
export const normalizarBusqueda = (texto: string): string =>
    texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export type FiltroModulos = "todos" | EstadoModuloEmpresa;

export const etiquetaFiltroModulos: Record<FiltroModulos, string> = {
    get todos() { return tSuscripcion("comun.filtroTodos"); },
    get activo() { return tSuscripcion("comun.filtroActivos"); },
    get disponible() { return tSuscripcion("comun.filtroDisponibles"); },
    get otro_plan() { return tSuscripcion("comun.filtroOtroPlan"); },
    get no_disponible() { return tSuscripcion("comun.filtroNoDisponibles"); },
};

/** Cada palabra buscada tiene que aparecer en el nombre, las descripciones, características o palabras clave. */
export const filtrarFichas = (fichas: FichaModuloEmpresa[], texto: string, filtro: FiltroModulos): FichaModuloEmpresa[] => {
    const palabras = normalizarBusqueda(texto).split(/\s+/).filter(Boolean);
    return fichas.filter((f) => {
        if (filtro !== "todos" && f.estado !== filtro) return false;
        if (!palabras.length) return true;
        const m = f.modulo;
        const pajar = normalizarBusqueda([m.nombre, m.id, m.descripcion, m.descripcionLarga, ...m.caracteristicas, ...m.palabrasClave].join(" "));
        return palabras.every((p) => pajar.includes(p));
    });
};

export const recuentoFichas = (fichas: FichaModuloEmpresa[]): Record<FiltroModulos, number> => {
    const r: Record<FiltroModulos, number> = { todos: fichas.length, activo: 0, disponible: 0, otro_plan: 0, no_disponible: 0 };
    for (const f of fichas) r[f.estado] += 1;
    return r;
};

/** «+20,00 €/mes», «Incluido en Pro», «Con el plan Pro (+15,00 €/mes)»… */
export const textoPrecioFicha = (f: FichaModuloEmpresa, p: Periodicidad): string => {
    switch (f.estado) {
        case "activo":
            return f.origen === "plan" ? tSuscripcion("comun.incluidoEnTuPlan")
                : f.origen === "cortesia" ? tSuscripcion("comun.deCortesia") : tSuscripcion("comun.contratado");
        case "disponible":
            return f.precio ? `+${textoImportePeriodo(f.precio[p], p)}` : "";
        case "otro_plan":
            if (!f.planAlternativo) return "";
            return f.precio
                ? tSuscripcion("comun.conElPlan", { plan: f.planAlternativo.nombre, precio: textoImportePeriodo(f.precio[p], p) })
                : tSuscripcion("comun.incluidoEnElPlan", { plan: f.planAlternativo.nombre });
        default:
            return tSuscripcion("comun.noSeOfrece");
    }
};

/** Recomendaciones del recomendador ya resueltas a fichas (las que no existan se descartan). */
export const fichasRecomendadas = (
    fichas: FichaModuloEmpresa[], recomendaciones: RecomendacionModulo[],
): { ficha: FichaModuloEmpresa; motivo: string }[] =>
    recomendaciones
        .map((r) => ({ ficha: fichas.find((f) => f.modulo.id === r.moduloId), motivo: r.motivo }))
        .filter((x): x is { ficha: FichaModuloEmpresa; motivo: string } => x.ficha !== undefined);
