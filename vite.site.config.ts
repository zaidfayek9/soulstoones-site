import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { outDir: "dist-site", emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 4000 },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
