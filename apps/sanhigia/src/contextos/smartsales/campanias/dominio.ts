import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { enlaceEmail, enlaceLlamar, enlaceWhatsapp } from "../clientes/dominio.ts";
import { fechaIso } from "../comun/dominio.ts";
import {
    CampaniaAPI,
    CampaniaLista,
    CampaniaListaAPI,
    ClienteCampania,
    ClientePrevio,
    ClientePrevioAPI,
    ConfiguracionCampania,
    ConfiguracionCampaniaAPI,
    ContextoNuevaCampania,
    EstadoNuevaCampania,
    FormularioCampania,
    ProductoCampania,
    ResumenCampania,
    ResumenCampaniaAPI,
    TipoCampania,
    TipoContacto,
    DatosContacto,
} from "./diseño.ts";
import { crearCampania, previsualizarCampania } from "./infraestructura.ts";

type ProcesarNuevaCampania = ProcesarContexto<EstadoNuevaCampania, ContextoNuevaCampania>;

export const textoTipoCampania: Record<TipoCampania, string> = {
    inactivos: "Clientes inactivos",
    ventaCruzada: "Venta cruzada",
    captacion: "Afinidad a un producto",
};

export const formularioInicial = (hoy: Date = new Date()): FormularioCampania => {
    const haceUnAño = new Date(hoy);
    haceUnAño.setFullYear(hoy.getFullYear() - 1);
    return {
        tipo: "inactivos",
        tipoProducto: "subfamilia",
        subfamilia: null,
        articulos: [],
        modoIncluidos: "alguno",
        excluidos: [],
        modoExcluidos: "ninguno",
        dias: 90,
        desde: fechaIso(haceUnAño),
        hasta: fechaIso(hoy),
        umbral: 0.7,
        nombre: "",
        descripcion: "",
    };
};

export const contextoInicial: ContextoNuevaCampania = {
    estado: "DEFINIENDO",
    formulario: formularioInicial(),
    agente: null,
    clientes: [],
    idCampania: null,
    errores: [],
};

// Venta cruzada siempre es por artículos; inactivos y afinidad, por subfamilia o por artículos.
export const tipoProductoDe = (formulario: FormularioCampania) =>
    formulario.tipo === "ventaCruzada" ? "listadearticulos" : formulario.tipoProducto;

export const erroresCampania = (formulario: FormularioCampania): string[] => {
    const tipoProducto = tipoProductoDe(formulario);
    const sinProducto = tipoProducto === "subfamilia" ? !formulario.subfamilia : formulario.articulos.length === 0;
    return [
        !formulario.nombre.trim() && "Indica el nombre de la campaña",
        sinProducto && (tipoProducto === "subfamilia" ? "Elige la subfamilia" : "Añade al menos un artículo"),
        formulario.tipo === "inactivos" && !(formulario.dias > 0) && "Indica los días sin compra",
        formulario.tipo === "ventaCruzada" && (!formulario.desde || !formulario.hasta || formulario.desde > formulario.hasta) && "Indica un periodo de compra válido",
        formulario.tipo === "captacion" && !(formulario.umbral > 0 && formulario.umbral <= 1) && "El umbral de afinidad va de 0 a 100 %",
    ].filter((e): e is string => !!e);
};

const listaProductos = (formulario: FormularioCampania) => {
    const lista_incluidos = { refs: formulario.articulos.map((a) => a.codigo).join(";"), tipo: formulario.tipo === "ventaCruzada" ? formulario.modoIncluidos : "alguno" };
    if (formulario.tipo !== "ventaCruzada" || formulario.excluidos.length === 0) return { lista_incluidos };
    return { lista_incluidos, lista_excluidos: { refs: formulario.excluidos.map((a) => a.codigo).join(";"), tipo: formulario.modoExcluidos } };
};

export const campaniaParaAPI = (formulario: FormularioCampania, agente: string | null): CampaniaAPI => {
    const tipoProducto = tipoProductoDe(formulario);
    return {
        tipo: formulario.tipo,
        tipoproducto: tipoProducto,
        subfamilia: tipoProducto === "subfamilia" ? (formulario.subfamilia?.codigo ?? null) : null,
        productos: tipoProducto === "listadearticulos" ? JSON.stringify(listaProductos(formulario)) : null,
        diasdesdeultimacompra: formulario.tipo === "inactivos" ? formulario.dias : null,
        fechainicioultimacompra: formulario.tipo === "ventaCruzada" ? formulario.desde : null,
        fechafinultimacompra: formulario.tipo === "ventaCruzada" ? formulario.hasta : null,
        umbralrecomendacion: formulario.tipo === "captacion" ? formulario.umbral : null,
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim() || null,
        codagente: agente,
    };
};

export const clientePrevioDesdeAPI = (cliente: ClientePrevioAPI): ClientePrevio => ({
    codCliente: cliente.codcliente,
    nombre: cliente.nombre,
    ciudad: cliente.ciudad,
    afinidad: cliente.afinidad === null ? null : Number(cliente.afinidad),
});

export const campaniaListaDesdeAPI = (campania: CampaniaListaAPI): CampaniaLista => ({
    id: String(campania.idcampania),
    nombre: campania.nombre,
    descripcion: campania.descripcion,
    tipo: campania.tipo,
    fechaAlta: campania.fechaalta,
    totales: Number(campania.totales) || 0,
    ganados: Number(campania.ganados) || 0,
    perdidos: Number(campania.perdidos) || 0,
    conseguidos: Number(campania.conseguidos) || 0,
});

export const configuracionDesdeAPI = (c: ConfiguracionCampaniaAPI): ConfiguracionCampania => ({
    tipoProducto: c.tipoproducto,
    subfamilia: c.subfamilia,
    articulos: c.articulos ?? [],
    modoIncluidos: c.modoincluidos,
    excluidos: c.excluidos ?? [],
    modoExcluidos: c.modoexcluidos,
    dias: c.diasdesdeultimacompra === null ? null : Number(c.diasdesdeultimacompra),
    desde: c.fechainicioultimacompra,
    hasta: c.fechafinultimacompra,
    umbral: c.umbralrecomendacion === null ? null : Number(c.umbralrecomendacion),
});

const fechaCorta = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—");

const textoProducto = (producto: ProductoCampania) =>
    producto.descripcion && producto.descripcion !== producto.codigo ? `${producto.descripcion} (${producto.codigo})` : producto.codigo;

export type CriterioCampania = { etiqueta: string; valor: string | string[] };

// Criterios de la campaña para su detalle, con las mismas etiquetas que el formulario de alta.
export const criteriosCampania = (tipo: TipoCampania, config: ConfiguracionCampania): CriterioCampania[] => {
    const criterios: CriterioCampania[] = [{ etiqueta: "Tipo de campaña", valor: textoTipoCampania[tipo] ?? tipo }];
    if (tipo === "inactivos" && config.dias !== null) criterios.push({ etiqueta: "Días sin comprar", valor: String(config.dias) });
    if (tipo === "ventaCruzada") criterios.push({ etiqueta: "Compras", valor: `Del ${fechaCorta(config.desde)} al ${fechaCorta(config.hasta)}` });
    if (tipo === "captacion" && config.umbral !== null) criterios.push({ etiqueta: "Afinidad mínima", valor: `${Math.round(config.umbral * 100)} %` });

    if (config.tipoProducto === "subfamilia") {
        criterios.push({ etiqueta: "Subfamilia", valor: config.subfamilia ? textoProducto(config.subfamilia) : "—" });
        return criterios;
    }
    criterios.push({ etiqueta: tipo === "ventaCruzada" ? "Compran estos artículos" : "Artículos", valor: config.articulos.map(textoProducto) });
    if (tipo !== "ventaCruzada") return criterios;
    criterios.push({ etiqueta: "Deben haber comprado", valor: config.modoIncluidos === "todos" ? "Todos" : "Alguno de ellos" });
    if (config.excluidos.length > 0) {
        criterios.push({ etiqueta: "Y no compran estos artículos", valor: config.excluidos.map(textoProducto) });
        // Mismos valores que en el alta: "ninguno" es "Alguno de ellos" y "alguno" es "Todos".
        criterios.push({ etiqueta: "Quedan fuera si compraron", valor: config.modoExcluidos === "alguno" ? "Todos" : "Alguno de ellos" });
    }
    return criterios;
};

export const resumenDesdeAPI = (resumen: ResumenCampaniaAPI): ResumenCampania => ({
    id: String(resumen.idcampania),
    nombre: resumen.nombre,
    descripcion: resumen.descripcion,
    tipo: resumen.tipo,
    fechaAlta: resumen.fechaalta,
    codAgente: resumen.codagente ?? null,
    configuracion: resumen.configuracion ? configuracionDesdeAPI(resumen.configuracion) : null,
    clientes: resumen.clientes.map((c) => ({
        codCliente: c.codcliente,
        nombre: c.nombre,
        ciudad: c.ciudad,
        latitud: c.latitud,
        longitud: c.longitud,
        idTrato: String(c.idtrato),
        estado: c.estado || "-",
        afinidad: c.afinidad === null ? null : Number(c.afinidad),
        ventas12Meses: Number(c.ventas12meses) || 0,
        ultimaCompra: c.ultimacompra,
        ventasCampania: Number(c.ventascampania) || 0,
    })),
});

export const trabajado = (cliente: ClienteCampania) => cliente.estado === "Ganado" || cliente.estado === "Perdido";

export const totalesCampania = (clientes: ClienteCampania[]) => ({
    total: clientes.length,
    trabajados: clientes.filter(trabajado).length,
    // Conseguido = tiene pedidos de productos de la campaña desde su alta (el trato se gana al contactarlo).
    conseguidos: clientes.filter((c) => c.ventasCampania > 0).length,
});

export const tiposContacto: { tipo: TipoContacto; texto: string; icono: string }[] = [
    { tipo: "Llamada", texto: "Llamar", icono: "telefono" },
    { tipo: "Email", texto: "Email", icono: "correo" },
    { tipo: "Whatsapp", texto: "WhatsApp", icono: "whatsapp" },
    { tipo: "Cita", texto: "Visita", icono: "calendario_evento" },
];

// Enlace que se abre al contactar (teléfono, correo o WhatsApp). La visita no abre nada fuera: va a su pantalla.
export const enlaceContacto = (tipo: TipoContacto, { telefono, email }: DatosContacto): string | null => {
    if (tipo === "Llamada") return enlaceLlamar(telefono);
    if (tipo === "Email") return enlaceEmail(email);
    if (tipo === "Whatsapp") return enlaceWhatsapp(telefono);
    return null;
};

// Aviso si al cliente le falta el dato para ese tipo de contacto (la tarea se puede crear igualmente).
export const avisoFaltaContacto = (tipo: TipoContacto, datos: DatosContacto): string | null => {
    if (tipo === "Cita" || enlaceContacto(tipo, datos)) return null;
    return tipo === "Email" ? "El cliente no tiene email." : "El cliente no tiene teléfono.";
};

export const recomendados = (clientes: ClienteCampania[]) =>
    clientes.filter((c) => !trabajado(c)).sort((a, b) => (b.afinidad ?? -1) - (a.afinidad ?? -1) || a.nombre.localeCompare(b.nombre));

export const trabajados = (clientes: ClienteCampania[]) => clientes.filter(trabajado);

export const conVentas = (clientes: ClienteCampania[]) =>
    clientes.filter((c) => c.ventasCampania > 0).sort((a, b) => b.ventasCampania - a.ventasCampania);

// Cambiar el tipo de campaña deja la configuración como nueva (artículos, subfamilia, fechas,
// umbral...), que no sirve para otro tipo; se conservan el nombre y la descripción u objetivo.
export const cambiarFormulario = (formulario: FormularioCampania, cambios: Partial<FormularioCampania>, hoy: Date = new Date()): FormularioCampania =>
    cambios.tipo && cambios.tipo !== formulario.tipo
        ? { ...formularioInicial(hoy), tipo: cambios.tipo, nombre: formulario.nombre, descripcion: formulario.descripcion }
        : { ...formulario, ...cambios };

// Puro: lo usan el evento "cambiar" y la pantalla al escribir (modificar, sin esperar a la máquina).
export const aplicarCambio = (ctx: ContextoNuevaCampania, cambios: Partial<FormularioCampania>): ContextoNuevaCampania => ({
    ...ctx,
    formulario: cambiarFormulario(ctx.formulario, cambios),
    errores: [],
});

export const cambiarProceso: ProcesarNuevaCampania = async (ctx, payload) => aplicarCambio(ctx, payload as Partial<FormularioCampania>);

export const fijarAgenteProceso: ProcesarNuevaCampania = async (ctx, payload) => ({ ...ctx, agente: (payload as string | null) ?? null });

export const previsualizarProceso: ProcesarNuevaCampania = async (ctx) => {
    const errores = erroresCampania(ctx.formulario);
    if (errores.length > 0) return { ...ctx, errores };
    const clientes = await previsualizarCampania(campaniaParaAPI(ctx.formulario, ctx.agente));
    return { ...ctx, estado: "REVISANDO", clientes, errores: [] };
};

export const volverProceso: ProcesarNuevaCampania = async (ctx) => ({ ...ctx, estado: "DEFINIENDO", errores: [] });

export const crearProceso: ProcesarNuevaCampania = async (ctx) => {
    if (ctx.clientes.length === 0) return { ...ctx, errores: ["La campaña no tiene clientes"] };
    const idCampania = await crearCampania(campaniaParaAPI(ctx.formulario, ctx.agente));
    return { ...ctx, estado: "CREADA", idCampania };
};
