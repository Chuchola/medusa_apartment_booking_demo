// Renders design/pug/pages/<name>.pug to design/<name>/code.html.
import { mkdir, readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pug from "pug"
import * as prettier from "prettier"

const pugDir = path.dirname(fileURLToPath(import.meta.url))
const designDir = path.dirname(pugDir)
const pagesDir = path.join(pugDir, "pages")

for (const file of (await readdir(pagesDir)).filter((f) => f.endsWith(".pug"))) {
  const name = path.basename(file, ".pug")
  const html = pug.renderFile(path.join(pagesDir, file), { basedir: pugDir })
  const formatted = await prettier.format(html, { parser: "html", printWidth: 160 })
  await mkdir(path.join(designDir, name), { recursive: true })
  await writeFile(path.join(designDir, name, "code.html"), formatted)
  console.log(`built ${name}/code.html`)
}

const START_PAGE = "00_start_page/code.html"
await writeFile(
  path.join(designDir, "index.html"),
  `<!doctype html>\n<meta charset="UTF-8" />\n<meta http-equiv="refresh" content="0; url=${START_PAGE}" />\n<title>bookiland design</title>\n<a href="${START_PAGE}">bookiland design</a>\n`
)
