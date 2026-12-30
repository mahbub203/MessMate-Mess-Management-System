/* ============================================================================
 * FILE: frontend-website/vite.config.js
 * WHAT THIS FILE DOES: Configures the Vite development server port (default 5173, overridden by VITE_PORT in .env) and forwards '/api' requests to the backend server.
 * CONNECTED TO: frontend-website/.env
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Edit VITE_PORT or VITE_API_TARGET inside frontend-website/.env rather than hardcoding here.
 * ============================================================================ */

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Defaults to port 5173 (matching CLIENT_URL) and can be overridden via VITE_PORT in .env
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_TARGET || "http://localhost:5000";

  return {
    plugins: [react()],
    server: {
      host: true,
      port: Number(env.VITE_PORT) || 5173,
      strictPort: true,
      allowedHosts: true,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
