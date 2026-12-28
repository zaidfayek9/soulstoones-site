import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  plugins: [react()],
  build: {
    outDir: "dist-intro",
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    lib: {
      entry: "src/intro-entry.tsx",
      formats: ["iife"],
      name: "SoulIntro",
      fileName: () => "intro.js",
      cssFileName: "intro",
    },
  },
});
