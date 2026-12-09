# AGENTS.md (apps/dashboard)

The admin dashboard of this project: an editable copy of `@medusajs/dashboard` (Vite + React 19,
React Router, TanStack Query, `@medusajs/ui`, Tailwind v4). It replaces the built-in Medusa admin
(`admin.disable: true` in `apps/backend/medusa-config.ts`) and talks to the backend through the
Admin API (`/admin/*`) with session auth. Recipe: [docs/admin-dashboard.md](../../docs/admin-dashboard.md).

## Origin

- Upstream: `https://github.com/medusajs/medusa`, tag `v2.23.2`
  (commit `4e12db5d15ed6199a97d1568c7752c6c8097f3b0`), path `packages/admin/dashboard`.
- Copied: `src`, `scripts`, `public`, `index.html`, `postcss.config.cjs`, `tsconfig*.json`,
  `.gitignore`; `LICENSE` from the upstream repo root. Not copied: `tsup.config.cjs` (library
  build), `vercel.json`, `CHANGELOG.md`, upstream `AGENTS.md` / `README.md`.
- `@medusajs/*` versions in `package.json` must equal the backend's Medusa version.

## Enterprise Edition

In 2.23.2 `ENTERPRISE-LICENSE.md` lists only `packages/modules/rbac`, `.../providers/auth-oidc`
and `packages/modules/audit` as Enterprise Materials; the dashboard's RBAC, SSO and audit-log
pages are MIT. Nothing was removed. These pages stay hidden while the modules are not installed
(`useIsModuleInstalled`). Recheck `ENTERPRISE-LICENSE.md` on every upgrade; if dashboard paths
appear there, delete them and replace guards with allow-all stubs (recipe, section 3.1).

## Deviations from upstream

Mark new deviations in code with a `// @dtc:` comment and list them here.

- `package.json`: own name, scripts and dependencies (no `workspace:*`, no root-hoisted tools);
  `@tanstack/query-core` added explicitly; `@ariakit/react` pinned to `0.4.44` (upstream lock).
- `vite.config.mts`: rewritten. `admin-vite-plugin` with no sources (the project has no Admin SDK
  extensions; the plugin only provides the empty `virtual:medusa/*` modules `src/app.tsx` imports),
  port 5173 with `strictPort` (the origin in `ADMIN_CORS` / `AUTH_CORS`),
  `__MAX_UPLOAD_FILE_SIZE__` from `VITE_MEDUSA_MAX_UPLOAD_FILE_SIZE` (default 1 MB as upstream),
  no `vite-plugin-inspect`.
- `src/index.css`: `@source` points at `node_modules/@medusajs/ui/dist` instead of the monorepo's
  `design-system/ui/src`.
- `src/lib/table/filter-utils.ts`: `DataTableFilterType` / `DataTableFilterOption` copied locally
  (upstream imported them from the monorepo's design-system build).
- `src/routes/orders/order-detail/components/order-summary-section/order-summary-section.tsx`:
  `AdminReservation` imported from `@medusajs/types` instead of `@medusajs/types/src/http`.
- `.prettierrc`: upstream root config with the Tailwind plugin for every file.
- `src/routes/products/product-edit/components/edit-product-form/edit-product-form.tsx`: changing a
  host's listing (`metadata.is_listing`) to Rejected asks for a reason, sent as
  `additional_data.review_note` (saved by `apps/backend/src/workflows/hooks/listing-review-note.ts`);
  keys `products.edit.rejectionReason*` in `en.json`, `uk.json` and `$schema.json`.
- `src/routes/products/product-detail/product-detail.tsx`: a host's listing (`metadata.is_listing`)
  hides the Options, Variants, Metadata, JSON, Sales Channels, Shipping configuration, Organize
  and Attributes sections; its main column adds the Pricing and Booking & availability sections
  above Media, its side column is the Listing section.
- New: `src/routes/products/product-detail/components/product-listing-section/` (the Listing
  sections: Listing with the host, review and details; Pricing; Booking & availability with the
  exceptions) and `src/hooks/api/listings.tsx`
  (`useProductListing`, `GET /admin/listings?product_id=`); keys `products.listing.*` in
  `en.json`, `uk.json` and `$schema.json`.
- `src/i18n/translations/en.json`, `uk.json`: product status `proposed` reads "In review" /
  "На модерації" (a host's listing waiting for moderation).

## Commands

Run from `apps/dashboard` (backend on :9000 first, see the root `AGENTS.md`):

```bash
pnpm run dev          # http://localhost:5173 (root: pnpm run dashboard:dev)
pnpm run typecheck
pnpm run test         # vitest; includes the en.json vs $schema.json translation test
pnpm run build        # dist/
pnpm run i18n:schema  # regenerate src/i18n/translations/$schema.json from en.json
pnpm run i18n:sync missing
```

Env: copy `.env.template` to `.env` (all values have defaults).
Admin user: `cd apps/backend && pnpm exec medusa user -e <email> -p <password>`.

## Rules

- Keep changes local: new code in new files and folders, minimal edits to upstream files (recipe,
  section 6). That is what keeps upgrades possible.
- New translation keys go to both `en.json` and `$schema.json`.
- Format only your own files: `node_modules/.bin/prettier --write <files>`. Never run prettier on
  a folder or on upstream files: the Tailwind plugin re-sorts classes and bloats the diff.
- The root ESLint ignores this app.
- Upgrades: apply the upstream diff between tags (recipe, section 8), never copy a new version
  over this one; then update the tag above.
- Before finishing: `typecheck`, `test`, `build`, and open the page in the browser.
