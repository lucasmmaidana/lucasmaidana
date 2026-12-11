/**
 * Prerenders projects and experience into index.html, and refreshes sitemap.xml.
 * Run after editing projects.js or experience.js:
 *
 *   node scripts/prerender.mjs
 */
import { readFile, writeFile } from "node:fs/promises"
import projects from "../projects.js"
import experience from "../experience.js"
import { projectCard, jobItem } from "../render.js"

const root = new URL("../", import.meta.url)
const file = new URL("index.html", root)
let html = await readFile(file, "utf8")

const inject = (name, markup) => {
  const re = new RegExp(`(<!-- prerender:${name} -->)[\\s\\S]*?(<!-- /prerender:${name} -->)`)
  if (!re.test(html)) throw new Error(`Marker for "${name}" not found in index.html`)
  html = html.replace(re, `$1${markup}\n          $2`)
}

inject("projects", projects.map(projectCard).join(""))
inject("experience", experience.map(jobItem).join(""))
await writeFile(file, html)

const today = new Date().toISOString().slice(0, 10)
const sitemapFile = new URL("sitemap.xml", root)
const sitemap = (await readFile(sitemapFile, "utf8")).replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`)
await writeFile(sitemapFile, sitemap)

console.log(`Prerendered ${projects.length} projects and ${experience.length} jobs. Sitemap lastmod: ${today}`)
