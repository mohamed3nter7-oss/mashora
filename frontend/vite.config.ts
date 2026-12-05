import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(root, "./src") },
  },
  build: {
    rollupOptions: {
      output: {
        // Separate vendor chunks so app updates do not re-download libraries.
        manualChunks: {
          react: ["react", "react-dom", "react-router"],
          supabase: ["@supabase/supabase-js"],
          ui: ["radix-ui", "lucide-react", "sonner", "react-dropzone"],
          data: ["@tanstack/react-query", "i18next", "react-i18next"],
        },
      },
    },
  },
  server: {
    port: 5173,
    // In development the Express API runs on :4000; the browser calls /api on the same origin.
    proxy: { "/api": "http://localhost:4000" },
  },
});
