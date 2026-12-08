import inject from "@medusajs/admin-vite-plugin"
import react from "@vitejs/plugin-react"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  const BASE = env.VITE_MEDUSA_BASE || "/"
  const BACKEND_URL = env.VITE_MEDUSA_BACKEND_URL || "http://localhost:9000"
  const STOREFRONT_URL =
    env.VITE_MEDUSA_STOREFRONT_URL || "http://localhost:8000"
  // Same default as upstream (1 MB)
  const MAX_UPLOAD_FILE_SIZE = env.VITE_MEDUSA_MAX_UPLOAD_FILE_SIZE
    ? Number(env.VITE_MEDUSA_MAX_UPLOAD_FILE_SIZE)
    : 1024 * 1024

  // Medusa project whose src/admin extensions are injected
  const MEDUSA_PROJECT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    env.VITE_MEDUSA_PROJECT || "../backend"
  )

  return {
    base: BASE,
    plugins: [
      react(),
      inject({ sources: [path.join(MEDUSA_PROJECT, "src", "admin")] }),
    ],
    define: {
      __BASE__: JSON.stringify(BASE),
      __BACKEND_URL__: JSON.stringify(BACKEND_URL),
      __STOREFRONT_URL__: JSON.stringify(STOREFRONT_URL),
      __AUTH_TYPE__: JSON.stringify("session"),
      __JWT_TOKEN_STORAGE_KEY__: JSON.stringify(""),
      __MAX_UPLOAD_FILE_SIZE__: JSON.stringify(MAX_UPLOAD_FILE_SIZE),
    },
    resolve: {
      // Extensions in MEDUSA_PROJECT import these from that project's
      // node_modules; one copy keeps React contexts (router, query, i18n,
      // toasts) shared with the dashboard
      dedupe: [
        "react",
        "react-dom",
        "react-router-dom",
        "react-i18next",
        "i18next",
        "@tanstack/react-query",
        "@medusajs/ui",
        "@medusajs/icons",
      ],
    },
    server: { port: 5173, strictPort: true },
  }
})
