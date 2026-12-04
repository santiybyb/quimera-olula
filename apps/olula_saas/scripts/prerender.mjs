// Prerender de la landing: mete el HTML de `/` dentro de <div id="root"> en dist/index.html.
// Se ejecuta tras `vite build` y `vite build --config vite.prerender.config.ts` (ver "build").
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rutaIndex = resolve(raiz, "dist/index.html");
const rutaSsr = resolve(raiz, "dist-ssr/prerender.js");

// Algunos módulos del ERP tocan window/localStorage al importarse: un DOM vacío basta.
const { window } = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "https://olula.app/" });
for (const clave of ["window", "document", "localStorage", "sessionStorage", "navigator", "location", "HTMLElement", "Node", "CustomEvent", "Event"]) {
    if (!(clave in globalThis) || clave === "window" || clave === "document") {
        Object.defineProperty(globalThis, clave, { value: window[clave], configurable: true, writable: true });
    }
}

// jsdom no implementa matchMedia: se prerenderiza la versión de escritorio (ninguna media query casa).
window.matchMedia = (query) => ({
    matches: false, media: query, onchange: null,
    addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { }, dispatchEvent: () => false,
});

const { renderLanding } = await import(pathToFileURL(rutaSsr).href);
const html = renderLanding();
if (!html.includes("<h1")) throw new Error("El prerender de la landing no ha generado contenido");

const index = readFileSync(rutaIndex, "utf8");
const vacio = '<div id="root"></div>';
if (!index.includes(vacio)) throw new Error(`No encuentro ${vacio} en dist/index.html`);
writeFileSync(rutaIndex, index.replace(vacio, `<div id="root">${html}</div>`));
rmSync(resolve(raiz, "dist-ssr"), { recursive: true, force: true });

console.log(`Landing prerenderizada en dist/index.html (${(html.length / 1024).toFixed(1)} KiB)`);
