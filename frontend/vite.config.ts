import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      "/auth": {
        target: process.env.VITE_BACKEND_URL || "http://backend:8000",
        changeOrigin: true,
        secure: false,
      },
      "/admin": {
        target: process.env.VITE_BACKEND_URL || "http://backend:8000",
        changeOrigin: true,
        secure: false,
      },
      "/carts": {
        target: process.env.VITE_BACKEND_URL || "http://backend:8000",
        changeOrigin: true,
        secure: false,
      },
      "/products": {
        target: process.env.VITE_BACKEND_URL || "http://backend:8000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
