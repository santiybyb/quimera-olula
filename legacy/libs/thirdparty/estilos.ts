import createCache from "@emotion/cache";
import { serializeStyles } from "@emotion/serialize";
import { useTheme } from "@mui/material/styles";
import { createMakeAndWithStyles } from "tss-react";

// Sustituto de `makeStyles` de @mui/styles (deprecado, sin versiones nuevas) sobre tss-react,
// con la misma firma que usa el legacy: `const useStyles = makeStyles(theme => ({...}))` y
// `const classes = useStyles()`.

type Estilos = Record<string, unknown>;
type Theme = ReturnType<typeof useTheme>;
type DefinicionEstilos = Estilos | ((theme: Theme) => Estilos);

// Caché propia sin insertionPoint: sus <style> se añaden al final del <head>, detrás de los de
// MUI, igual que hacía JSS. Así los estilos de makeStyles siguen ganando a los de los componentes.
const cacheMakeStyles = createCache({ key: "qmk", prepend: false });

const { makeStyles: tssMakeStyles } = createMakeAndWithStyles({ useTheme, cache: cacheMakeStyles });

const esObjeto = (v: unknown): v is Estilos => typeof v === "object" && v !== null && !Array.isArray(v);

// JSS permitía estilos globales con la clave "@global" (core/Container.style.js define así las
// barras de scroll de toda la app); tss-react no la entiende y la convertiría en una clase que
// nadie usa. Se insertan como CSS global en la caché, igual que el componente <Global> de emotion.
const globalesInsertados = new Set<string>();

export const insertarGlobales = (globales: Estilos): void => {
  const serializado = serializeStyles([globales as never], cacheMakeStyles.registered);
  if (globalesInsertados.has(serializado.name)) return;
  globalesInsertados.add(serializado.name);
  cacheMakeStyles.insert("", serializado, cacheMakeStyles.sheet, false);
};

// JSS permitía referenciar otra regla con `$nombre` ("&$disabled"); en tss-react es `.${classes.nombre}`
export const traducirReferencias = (estilos: Estilos, clases: Record<string, string>): Estilos =>
  Object.fromEntries(
    Object.entries(estilos).map(([clave, valor]) => [
      clave.replace(/\$([A-Za-z_][\w-]*)/g, (_, nombre: string) => `.${clases[nombre]}`),
      esObjeto(valor) ? traducirReferencias(valor, clases) : valor,
    ]),
  );

// JSS aceptaba reglas con valor null/undefined (p. ej. `root: null` o `overrides: theme.overrides`
// cuando el tema no lo define) y las ignoraba; tss-react necesita un objeto por regla
export const normalizarReglas = (estilos: unknown): Estilos =>
  esObjeto(estilos)
    ? Object.fromEntries(Object.entries(estilos).map(([regla, valor]) => [regla, esObjeto(valor) ? valor : {}]))
    : {};

// Emotion reutiliza la misma clase para estilos idénticos. Si dos makeStyles distintos declaran la
// misma regla (p. ej. `success` en SkewedAdornment y en ButtonContacto), la clase se insertaba una
// sola vez, con el orden del primero que se pintaba, y podía quedar por detrás de otra regla del
// segundo (`adornment` con su backgroundColor), al revés que en JSS, donde cada makeStyles tenía
// su hoja con las reglas en orden. Un nombre único por makeStyles evita compartir clases.
let contadorHojas = 0;

const extraerGlobales = (estilos: unknown): unknown => {
  if (!esObjeto(estilos) || !("@global" in estilos)) return estilos;
  const { "@global": globales, ...reglas } = estilos;
  if (esObjeto(globales)) insertarGlobales(globales);
  return reglas;
};

export const makeStyles = (definicion: DefinicionEstilos, opciones: { name?: string } = {}) => {
  contadorHojas += 1;
  const nombre = opciones.name ? `${opciones.name}${contadorHojas}` : `h${contadorHojas}`;
  const useTss = tssMakeStyles({ name: nombre })((theme, _params, clases) =>
    traducirReferencias(
      normalizarReglas(extraerGlobales(typeof definicion === "function" ? definicion(theme) : definicion)),
      clases as Record<string, string>,
    ) as never,
  );
  // El legacy llama a useStyles() o useStyles(props); los estilos no dependen de props
  return (_props?: unknown) => useTss().classes as Record<string, string>;
};
