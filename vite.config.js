import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    proxy: {
      "/rpc": {
        target: "https://fordmaier-prod.fordmaier.cz",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
