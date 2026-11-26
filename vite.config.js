import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/static/build/",
  build: {
    outDir: "static/build",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: "frontend/src/main.jsx",
      output: {
        entryFileNames: "portfolio.js",
        assetFileNames: (assetInfo) =>
          assetInfo.name && assetInfo.name.endsWith(".css")
            ? "portfolio.css"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
});
