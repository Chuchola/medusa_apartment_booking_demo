import { readFile } from "node:fs/promises"
import path from "node:path"

// MapLibre's web worker, served from the installed package so it always
// matches maplibre-gl's version. The bundler can't follow the worker URL that
// maplibre-gl builds at runtime, so the map points at this route instead
// (setWorkerUrl in src/modules/search/components/stay-map.tsx).
const WORKER = path.join(
  process.cwd(),
  "node_modules",
  "maplibre-gl",
  "dist",
  "maplibre-gl-worker.mjs"
)

export async function GET() {
  try {
    return new Response(await readFile(WORKER), {
      headers: {
        "Content-Type": "text/javascript; charset=utf-8",
        // The URL carries the version, so a new version is a new URL
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
