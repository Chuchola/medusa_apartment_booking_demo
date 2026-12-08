import { defineConfig } from "eslint/config"
import medusa from "@medusajs/eslint-plugin"

export default defineConfig([
  // Copy of @medusajs/dashboard: upstream code, its own prettier, no backend rules
  { ignores: ["apps/dashboard/**"] },
  ...medusa.configs.recommended,
])
