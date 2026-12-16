import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import manifest from "./build/manifest.json";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const pages = mode === "pages";
  const lan = mode === "lan";
  if (lan && (!env.VITE_TLS_KEY || !env.VITE_TLS_CERT)) {
    throw new Error("Для режима lan укажите VITE_TLS_KEY и VITE_TLS_CERT.");
  }
  const https = lan ? {
    key: readFileSync(env.VITE_TLS_KEY),
    cert: readFileSync(env.VITE_TLS_CERT),
  } : undefined;
  const manifestPath = lan ? "/" : "./";

  return {
    base: pages ? (env.VITE_PAGES_BASE || "/DavydovKirill_frontend_5_sem/") : "/",
    plugins: [react(), {
      name: "soil-pwa-manifest",
      transformIndexHtml: () => pages || lan ? [
        { tag: "link", attrs: { rel: "manifest", href: `${manifestPath}manifest.webmanifest` } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: `${manifestPath}icons/icon-192.png` } },
      ] : [],
      configureServer(server) {
        if (!lan) return;
        const lanManifest = JSON.stringify({
          ...manifest,
          name: "Типы грунтов — ЛР7",
          short_name: "Грунты ЛР7",
          start_url: "./soil_types",
        });
        server.middlewares.use("/manifest.webmanifest", (_request, response) => {
          response.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
          response.end(lanManifest);
        });
      },
    }],
    server: {
      host: lan ? (env.VITE_LAN_HOST || "0.0.0.0") : "127.0.0.1",
      port: lan ? 3443 : Number(env.VITE_PORT || 3000),
      strictPort: lan,
      https,
      proxy: {
        "^/api(?:/|$)": {
          target: env.VITE_API_TARGET || "http://127.0.0.1:3004",
          changeOrigin: true,
          timeout: 5000,
          proxyTimeout: 5000,
        },
        "/s3/soil-types/": {
          target: env.VITE_MEDIA_TARGET || "http://127.0.0.1:9000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/s3/, ""),
        },
      },
    },
  };
});
