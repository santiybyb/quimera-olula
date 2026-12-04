/// <reference types="vitest/config" />
/// <reference types="vite/client" />

import ViteYaml from "@modyfi/vite-plugin-yaml";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin, type UserConfig } from "vite";
import { VitePWA, type ManifestOptions } from 'vite-plugin-pwa';

/** Iconos comunes de la app instalable (pwa/). Se sirven en dev y se copian al build de cada app. */
const ICONOS_PWA = ["icono-192.png", "icono-512.png", "icono-maskable-512.png", "apple-touch-icon.png"];
const RUTA_ICONOS = "pwa";
const COLOR_TEMA = "#ffffff";

const iconosPwa = (): Plugin => ({
  name: "olula-iconos-pwa",
  apply: (config) => !config.build?.ssr,
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const fichero = req.url?.match(new RegExp(`^/${RUTA_ICONOS}/([^/?]+)`))?.[1];
      if (!fichero || !ICONOS_PWA.includes(fichero)) return next();
      res.setHeader("Content-Type", "image/png");
      res.end(readFileSync(new URL(`./${RUTA_ICONOS}/${fichero}`, import.meta.url)));
    });
  },
  generateBundle() {
    for (const fichero of ICONOS_PWA) {
      this.emitFile({
        type: "asset",
        fileName: `${RUTA_ICONOS}/${fichero}`,
        source: readFileSync(fileURLToPath(new URL(`./${RUTA_ICONOS}/${fichero}`, import.meta.url))),
      });
    }
  },
  transformIndexHtml: () => [
    { tag: "link", attrs: { rel: "apple-touch-icon", href: `/${RUTA_ICONOS}/apple-touch-icon.png` }, injectTo: "head" },
    { tag: "meta", attrs: { name: "theme-color", content: COLOR_TEMA }, injectTo: "head" },
  ],
});

const MANIFEST_OLULA: Partial<ManifestOptions> = {
  name: 'Olula',
  short_name: 'Olula',
  description: 'Olula ERP, desarrollado por YEBOYEBO',
  lang: 'es',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  theme_color: COLOR_TEMA,
  background_color: COLOR_TEMA,
  icons: [
    { src: `/${RUTA_ICONOS}/icono-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `/${RUTA_ICONOS}/icono-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `/${RUTA_ICONOS}/icono-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

export interface OpcionesConfig {
  /** Campos del manifest que la app sobrescribe (nombre, iconos…). Lo que no indique se hereda de Olula. */
  manifest?: Partial<ManifestOptions>;
}

/**
 * Configuración base de todas las apps. Una app que quiera otro nombre o iconos en la
 * versión instalable usa `crearConfig({ manifest: { name: "…", short_name: "…" } })`.
 */
export const crearConfig = ({ manifest = {} }: OpcionesConfig = {}): UserConfig => defineConfig({
  build: {
    target: 'esnext',
  },
  server: {
    allowedHosts: true,
  },
  plugins: [
    react(),
    ViteYaml(),
    iconosPwa(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { ...MANIFEST_OLULA, ...manifest },
      devOptions: {
        enabled: false,
        type: 'module',
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 16 * 1024 * 1024,
        clientsClaim: true,
        skipWaiting: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: new RegExp("^http://localhost:8005/cache"),
            handler: "CacheFirst",
            method: "GET",
            options: {
              cacheName: "cache-erp",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 2, // <== 2 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    })
  ],
  test: {
    globals: true,
    environment: 'jsdom',
  },
});

export default crearConfig();
