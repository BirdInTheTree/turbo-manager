import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages serves the app from a subpath, so the base must match the repo name.
export default defineConfig({
  base: "/turbo-manager/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Turbo Manager",
        short_name: "Turbo",
        description: "Оценка заголовка, описания и тегов для YouTube",
        lang: "ru",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#101418",
        theme_color: "#171d23",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
