import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The proxy sends /api calls to Express, so cookies work without CORS trouble.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": "http://localhost:5000" } },
});
