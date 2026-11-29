import fs from "node:fs";
import path from "node:path";
import { defineConfig, type ServerOptions } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const REPO_BASE = "/The-Star-Mass-Calculator-Frontend/";
const CERT_DIR = path.resolve(import.meta.dirname, "certs");

const readHttpsOptions = (): ServerOptions["https"] => {
    const keyPath = path.join(CERT_DIR, "cert.key");
    const certPath = path.join(CERT_DIR, "cert.crt");
    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
        return undefined;
    }
    return {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
    };
};

export default defineConfig(({ command }) => {
    const base = command === "build" ? REPO_BASE : "/";

    return {
        base,
        plugins: [
            react(),
            VitePWA({
                registerType: "autoUpdate",
                injectRegister: false,
                devOptions: {
                    enabled: true,
                    navigateFallbackAllowlist: [/^\/$/],
                },
                includeAssets: ["favicon.svg", "apple-touch-icon.png"],
                manifest: {
                    name: "Спектральные классы звёзд",
                    short_name: "Спектр. классы",
                    description: "Каталог и лента спектральных классов звёзд",
                    lang: "ru",
                    start_url: base,
                    scope: base,
                    display: "standalone",
                    orientation: "portrait-primary",
                    background_color: "#000008",
                    theme_color: "#090a1c",
                    icons: [
                        { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
                        { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
                        { src: "maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
                    ],
                },
                workbox: {
                    globPatterns: ["**/*.{js,css,html,svg,png,jpg,mp4}"],
                    maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
                    navigateFallbackDenylist: [/^\/api/, /^\/media/],
                    runtimeCaching: [
                        {
                            urlPattern: ({ url, request }) =>
                                url.pathname.startsWith("/media/") && request.destination === "image",
                            handler: "CacheFirst",
                            options: {
                                cacheName: "media-images",
                                expiration: { maxEntries: 100, maxAgeSeconds: 7 * 24 * 60 * 60 },
                            },
                        },
                    ],
                },
            }),
        ],
        server: {
            port: 3001,
            host: true,
            strictPort: true,
            https: readHttpsOptions(),
            proxy: {
                "/api": {
                    target: "http://localhost:3000",
                    changeOrigin: true,
                },
                "/media": {
                    target: "http://localhost:9000",
                    changeOrigin: true,
                },
            },
        },
    };
});
