import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
plugins: [
react(),

VitePWA({
  registerType: "autoUpdate",

  manifest: {
    name: "خوشمزه",
    short_name: "خوشمزه",
    description: "سامانه مدیریت و محاسبه قیمت محصولات خوشمزه",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7f2ef",
    theme_color: "#792d40"
  },

  workbox: {
    globPatterns: [
      "**/*.{js,css,html,ico,png,svg,woff,woff2,ttf}"
    ],
    navigateFallback: "index.html",
    maximumFileSizeToCacheInBytes: 5000000
  }
})

]
});