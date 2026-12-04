import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.ts";
import {
    CambiosFormaEnvioTienda,
    EdicionFormaEnvioTienda,
    FormaEnvioTienda,
    NuevaFormaEnvioTienda,
    TipoFormaEnvioTienda,
} from "./diseño.ts";

export const TEXTO_ENTREGA_PADRES = "Entrega a los padres";

export const opcionesTipo: { valor: TipoFormaEnvioTienda; descripcion: string }[] = [
    { valor: "DOMICILIO", descripcion: "A domicilio" },
    { valor: "RECOGIDA", descripcion: "Recogida" },
];

export const textoTipo = (tipo: TipoFormaEnvioTienda): string =>
    opcionesTipo.find((o) => o.valor === tipo)?.descripcion ?? tipo;

export const esRecogida = (forma: { tipo: TipoFormaEnvioTienda }): boolean => forma.tipo === "RECOGIDA";

export const formaEnvioVacia = (): FormaEnvioTienda => ({
    id: "",
    websiteId: 0,
    codigo: "",
    nombre: "",
    descripcion: "",
    tipo: "RECOGIDA",
    orden: 0,
    activo: true,
    entregaPadres: false,
});

export const nuevaFormaEnvioVacia = (): NuevaFormaEnvioTienda => ({
    tipo: "RECOGIDA",
    codigo: "",
    nombre: "",
    descripcion: "",
    entregaPadres: false,
});

export const metaNuevaFormaEnvio: MetaModelo<NuevaFormaEnvioTienda> = {
    campos: {
        tipo: { tipo: "selector", requerido: true },
        codigo: { requerido: true, validacion: (m) => stringNoVacio(m.codigo) },
        nombre: { requerido: true, validacion: (m) => stringNoVacio(m.nombre) },
        descripcion: {},
        entregaPadres: { tipo: "checkbox" },
    },
    editable: (m, campo) => campo !== "entregaPadres" || esRecogida(m),
    onChange: (m, campo) => (campo === "tipo" && !esRecogida(m) ? { ...m, entregaPadres: false } : m),
};

export const edicionDeForma = (forma: FormaEnvioTienda): EdicionFormaEnvioTienda => ({
    nombre: forma.nombre,
    descripcion: forma.descripcion,
    orden: forma.orden,
    activo: forma.activo,
    entregaPadres: forma.entregaPadres,
});

export const metaEdicionFormaEnvio: MetaModelo<EdicionFormaEnvioTienda> = {
    campos: {
        nombre: { requerido: true, validacion: (m) => stringNoVacio(m.nombre) },
        descripcion: {},
        orden: { tipo: "entero" },
        activo: { tipo: "checkbox" },
        entregaPadres: { tipo: "checkbox" },
    },
};

export const cambiosDeEdicion = (forma: FormaEnvioTienda, e: EdicionFormaEnvioTienda): CambiosFormaEnvioTienda => {
    const original = edicionDeForma(forma);
    const cambios: CambiosFormaEnvioTienda = {};
    if (e.nombre.trim() !== original.nombre) cambios.nombre = e.nombre.trim();
    if (e.descripcion !== original.descripcion) cambios.descripcion = e.descripcion.trim() || null;
    if (Number(e.orden) !== original.orden) cambios.orden = Number(e.orden);
    if (e.activo !== original.activo) cambios.activo = e.activo;
    if (esRecogida(forma) && e.entregaPadres !== original.entregaPadres) cambios.entregaPadres = e.entregaPadres;
    return cambios;
};

export const hayCambios = (cambios: CambiosFormaEnvioTienda): boolean => Object.keys(cambios).length > 0;
