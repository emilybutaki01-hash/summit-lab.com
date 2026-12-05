import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const backendUrl = env.BACKEND_URL?.replace(/\/+$/, "")

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(process.cwd(), "src"),
      },
    },
    server: {
      proxy: backendUrl
        ? {
            "/api/v1": {
              target: backendUrl,
              changeOrigin: true,
            },
            "/api": {
              target: backendUrl,
              changeOrigin: true,
            },
          }
        : undefined,
    },
  }
})
