/**
 * Regenerates the resume PDFs from resume/index.html (EN) and resume/es.html (ES).
 * Needs Playwright:  npm i -g playwright && npx playwright install chromium
 *
 *   node scripts/resume-pdf.mjs
 */
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"

// require() also resolves globally installed packages (NODE_PATH), unlike import
const { chromium } = createRequire(import.meta.url)("playwright")

const root = fileURLToPath(new URL("../", import.meta.url))
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" }

const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))
  if (path.endsWith("/")) path += "index.html"
  try {
    const body = await readFile(join(root, path))
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(0)

const base = `http://localhost:${server.address().port}`
const jobs = [
  ["/resume/", ["Resume_Lucas_Maidana.pdf", "Lucas Maidana Resume.pdf"]],
  ["/resume/es.html", ["Lucas Maidana CV.pdf"]],
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [url, outputs] of jobs) {
  await page.goto(base + url, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  for (const out of outputs) {
    await page.pdf({ path: join(root, out), format: "A4", printBackground: true, preferCSSPageSize: true })
    console.log("✓", out)
  }
}
await browser.close()
server.close()
