import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@soryen/contract-client": path.resolve(
        __dirname,
        "../../packages/contract-client/src/index.ts"
      )
    }
  },
  server: {
    port: 5173
  },
  build: {
    chunkSizeWarningLimit: 1200
  }
});
