import { useEffect, useState } from "react";
import { preferencias } from "./preferencias.js";

/**
 * Tema de color de la interfaz. «auto» sigue al sistema operativo (prefers-color-scheme);
 * «claro» y «oscuro» lo fijan. Se guarda en las preferencias locales (`quimera-preferencias`).
 *
 * El CSS (tema.css) define los colores con `light-dark()`, que obedece a `color-scheme`:
 * aquí solo se pone `data-tema` en <html>, y tema.css traduce ese atributo a `color-scheme`.
 * El script en línea de cada index.html hace lo mismo antes de pintar, para que no parpadee.
 */
export type Tema = "auto" | "claro" | "oscuro";

export const TEMAS: Tema[] = ["auto", "claro", "oscuro"];

const CLAVE = "tema";
const EVENTO = "quimera-tema";

const esTema = (valor: unknown): valor is Tema =>
    TEMAS.includes(valor as Tema);

export const temaGuardado = (): Tema => {
    try {
        const valor = preferencias.get<unknown>(CLAVE, "auto");
        return esTema(valor) ? valor : "auto";
    } catch {
        return "auto";
    }
};

export const aplicarTema = (tema: Tema): void => {
    const raiz = document.documentElement;
    if (tema === "auto") delete raiz.dataset.tema;
    else raiz.dataset.tema = tema;
};

export const cambiarTema = (tema: Tema): void => {
    try {
        preferencias.set(CLAVE, tema);
    } catch {
        // Sin almacenamiento local: el tema dura lo que la pestaña.
    }
    aplicarTema(tema);
    window.dispatchEvent(new CustomEvent<Tema>(EVENTO, { detail: tema }));
};

const consultaOscuro = () => window.matchMedia?.("(prefers-color-scheme: dark)");

/** Si la interfaz se ve oscura ahora mismo (por preferencia o por el sistema). */
export const esOscuro = (tema: Tema = temaGuardado()): boolean =>
    tema === "oscuro" || (tema === "auto" && !!consultaOscuro()?.matches);

/** El tema elegido, su setter y si la interfaz está oscura; se repinta al cambiar el sistema. */
export const useTema = (): { tema: Tema; oscuro: boolean; cambiar: (t: Tema) => void } => {
    const [tema, setTema] = useState<Tema>(temaGuardado);
    const [sistemaOscuro, setSistemaOscuro] = useState(() => !!consultaOscuro()?.matches);

    useEffect(() => {
        const alCambiarTema = (e: Event) => setTema((e as CustomEvent<Tema>).detail);
        const consulta = consultaOscuro();
        const alCambiarSistema = (e: MediaQueryListEvent) => setSistemaOscuro(e.matches);
        window.addEventListener(EVENTO, alCambiarTema);
        consulta?.addEventListener?.("change", alCambiarSistema);
        return () => {
            window.removeEventListener(EVENTO, alCambiarTema);
            consulta?.removeEventListener?.("change", alCambiarSistema);
        };
    }, []);

    return {
        tema,
        oscuro: tema === "oscuro" || (tema === "auto" && sistemaOscuro),
        cambiar: cambiarTema,
    };
};
