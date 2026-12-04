import { MetaModelo } from "@olula/lib/dominio.ts";
import { sinTexto } from "#/almacen/comun/dominio.ts";
import { EstadoImpresora, Impresora, ModoSalida, NuevaImpresora } from "./diseño.ts";
import { tAlmacen } from "#/almacen/i18n/index.ts";

const LARGO_CODIGO = 20;
const PUERTO_MAXIMO = 65535;

export const opcionesModoSalida: { valor: ModoSalida; descripcion: string }[] = [
    { valor: "arrancar", get descripcion() { return tAlmacen("impresora.arrancarSinCortador"); } },
    { valor: "cortar", get descripcion() { return tAlmacen("impresora.cortar"); } },
    { valor: "despegar", get descripcion() { return tAlmacen("impresora.despegar"); } },
];

type CamposImpresora = Pick<NuevaImpresora,
    "codigo" | "host" | "puerto" | "anchoMm" | "altoMm" | "puntosPorMm" | "desplazamientoX"
>;

/** Devuelve `true` si es válida o el mensaje del primer error. */
export const validarImpresora = (m: CamposImpresora): string | true => {
    if (sinTexto(m.codigo)) return tAlmacen("impresora.elCodigoEsObligatorio");
    if (m.codigo.length > LARGO_CODIGO) return tAlmacen("impresora.elCodigoAdmiteComoMaximo", { largo: LARGO_CODIGO });
    if (sinTexto(m.host)) return tAlmacen("impresora.laDireccionEsObligatoria");
    if (!Number.isInteger(m.puerto) || m.puerto < 1 || m.puerto > PUERTO_MAXIMO) return tAlmacen("impresora.elPuertoDebeEstarEntre");
    if (!(m.anchoMm > 0) || !(m.altoMm > 0)) return tAlmacen("impresora.anchoYAltoMayoresQueCero");
    if (!(m.puntosPorMm > 0)) return tAlmacen("impresora.puntosPorMmMayoresQueCero");
    if (!(m.desplazamientoX >= 0)) return tAlmacen("impresora.desplazamientoNoNegativo");
    return true;
};

const camposImpresora = {
    codigo: { requerido: true },
    descripcion: { requerido: false },
    host: { requerido: true },
    puerto: { requerido: true, tipo: "entero" as const },
    anchoMm: { requerido: true, tipo: "entero" as const },
    altoMm: { requerido: true, tipo: "entero" as const },
    puntosPorMm: { requerido: true, tipo: "entero" as const },
    desplazamientoX: { requerido: true, tipo: "entero" as const },
    modoSalida: { requerido: true },
};

/** Valores por defecto: los de la PC45d a 203 dpi con etiqueta de 100 × 150 mm. */
export const nuevaImpresoraVacia: NuevaImpresora = {
    codigo: "",
    descripcion: "",
    host: "",
    puerto: 9100,
    anchoMm: 100,
    altoMm: 150,
    puntosPorMm: 8,
    desplazamientoX: 0,
    modoSalida: "arrancar",
};

export const impresoraVacia = (): Impresora => ({ id: "", ...nuevaImpresoraVacia });

export const metaImpresora: MetaModelo<Impresora> = {
    campos: camposImpresora,
    validacion: validarImpresora,
};

export const metaNuevaImpresora: MetaModelo<NuevaImpresora> = {
    campos: camposImpresora,
    validacion: validarImpresora,
};

export const tamañoEtiqueta = (i: Pick<Impresora, "anchoMm" | "altoMm">): string =>
    `${i.anchoMm} × ${i.altoMm} mm`;

/** Texto corto del estado: "Lista" o los problemas que impiden imprimir. */
export const textoEstadoImpresora = (estado: EstadoImpresora): string => {
    if (estado.lista) {
        return estado.etiquetasEnCola > 0
            ? tAlmacen("impresora.listaConCola", { cantidad: estado.etiquetasEnCola })
            : tAlmacen("impresora.lista");
    }
    const problemas = [
        estado.sinPapel && tAlmacen("impresora.sinPapel"),
        estado.enPausa && tAlmacen("impresora.enPausa"),
        estado.cabezalAbierto && tAlmacen("impresora.cabezalAbierto"),
    ].filter(Boolean);
    return tAlmacen("impresora.noPuedeImprimir", { problemas: problemas.join(", ") });
};
