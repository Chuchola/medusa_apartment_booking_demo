// Static preview server for the design/ folder only. Usage: node .claude/scripts/serve-design.mjs [port]
import { createServer } from "node:http"
import { readFile, stat } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "design")
const port = Number(process.argv[2]) || 4173
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
}

createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname)
    let file = path.resolve(root, "." + urlPath)
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end("Forbidden")
      return
    }
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html")
    const body = await readFile(file)
    res.writeHead(200, {
      "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache",
    })
    res.end(body)
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("Not found")
  }
}).listen(port, () => console.log(`design preview: http://localhost:${port}/`))
