import type { PluginOption, UserConfig } from "vite";
import base from "./vite.config.ts";

/**
 * Build SSR solo para prerenderizar la landing (src/prerender.tsx → dist-ssr/). Misma
 * configuración que la app (alias, CSS modules con los mismos nombres de clase) pero sin el
 * plugin PWA, que regeneraría el service worker.
 */
const sinPwa = (plugins: PluginOption[] = []): PluginOption[] =>
    plugins.flat(Infinity as 1).filter((p) => !(p && typeof p === "object" && "name" in p && String(p.name).startsWith("vite-plugin-pwa")));

const config: UserConfig = {
    ...base,
    plugins: sinPwa(base.plugins),
    ssr: { noExternal: true },
    build: {
        ssr: "src/prerender.tsx",
        outDir: "dist-ssr",
        emptyOutDir: true,
        copyPublicDir: false,
        rollupOptions: { input: "src/prerender.tsx" },
    },
};

export default config;
