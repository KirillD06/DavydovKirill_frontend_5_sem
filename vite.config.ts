import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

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

  return {
    base: pages ? (env.VITE_PAGES_BASE || "/DavydovKirill_frontend_5_sem/") : "/",
    plugins: [react(), {
      name: "soil-pages-manifest",
      transformIndexHtml: () => pages ? [
        { tag: "link", attrs: { rel: "manifest", href: "./manifest.webmanifest" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "./icons/icon-192.png" } },
      ] : [],
    }],
    server: {
      host: lan ? (env.VITE_LAN_HOST || "0.0.0.0") : "127.0.0.1",
      port: lan ? 3443 : 3000,
      strictPort: true,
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
