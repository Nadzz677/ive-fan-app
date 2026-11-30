import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = import.meta.dirname;

/**
 * Dedicated static SPA build config for Capacitor (Android).
 * Leaves TanStack Start SSR (`vite.config.ts` / `npm run build`) untouched.
 */
export default defineConfig({
  root: path.resolve(rootDir, "mobile"),
  publicDir: path.resolve(rootDir, "public"),
  envDir: rootDir,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  build: {
    outDir: path.resolve(rootDir, "dist-mobile"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("firebase") || id.includes("@firebase")) return "vendor-firebase";
          if (id.includes("@tanstack")) return "vendor-tanstack";
          if (id.includes("@capacitor")) return "vendor-capacitor";
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("react-dom") || id.includes("react")) return "vendor-react";
          return undefined;
        },
      },
    },
  },
});
