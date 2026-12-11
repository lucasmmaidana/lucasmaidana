import projects from "./projects.js"
import experience from "./experience.js"

const INITIAL_PROJECTS = 6

const $ = (sel, root = document) => root.querySelector(sel)
const escape = (str = "") => String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

/* ---------- Theme ---------- */
const root = document.documentElement

$(".theme-toggle").addEventListener("click", () => {
  const current = root.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  const next = current === "light" ? "dark" : "light"
  root.dataset.theme = next
  localStorage.setItem("theme", next)
})

/* ---------- Projects ---------- */
const projectsEl = $("#projects-list")
const filtersEl = $(".filters")
const loadMoreButton = $("#loadMoreProjects")
let activeFilter = "All"
let showAll = false

const placeholder = (name) => {
  const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 250'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue} 60% 30%)'/><stop offset='1' stop-color='hsl(${(hue + 60) % 360} 70% 18%)'/></linearGradient></defs><rect width='400' height='250' fill='url(#g)'/><text x='50%' y='54%' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='44' fill='rgba(255,255,255,.85)'>${escape(name)}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function projectCard(project) {
  const href = project.demo || project.repo
  const img = project.img || placeholder(project.name)
  return `
    <article class="project ${project.featured ? "project--featured" : ""}">
      <a class="project__img" href="${escape(href)}" tabindex="-1" aria-hidden="true">
        <img loading="lazy" src="${escape(img)}" alt="" data-name="${escape(project.name)}" />
      </a>
      <div class="project__body">
        <h3><a href="${escape(href)}">${escape(project.name)}</a></h3>
        <p class="project__description">${escape(project.description).replace(/\n/g, "<br>")}</p>
        <ul class="tags" aria-label="Stack">${project.stack.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>
        <div class="project__links">
          ${project.demo ? `<a href="${escape(project.demo)}">Live <span aria-hidden="true">↗</span></a>` : ""}
          ${project.repo ? `<a href="${escape(project.repo)}">Code <span aria-hidden="true">↗</span></a>` : ""}
        </div>
      </div>
    </article>`
}

function renderProjects() {
  const filtered = activeFilter === "All" ? projects : projects.filter((p) => p.stack.includes(activeFilter))
  const visible = showAll || activeFilter !== "All" ? filtered : filtered.slice(0, INITIAL_PROJECTS)
  projectsEl.innerHTML = visible.map(projectCard).join("")
  loadMoreButton.hidden = visible.length >= filtered.length

  projectsEl.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => (img.src = placeholder(img.dataset.name)), { once: true })
  })
}

function renderFilters() {
  const counts = {}
  projects.forEach((p) => p.stack.forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
  const top = Object.entries(counts)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t)
  filtersEl.innerHTML = ["All", ...top].map((t) => `<button type="button" aria-pressed="${t === activeFilter}">${escape(t)}</button>`).join("")
}

filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button")
  if (!btn) return
  activeFilter = btn.textContent
  renderFilters()
  renderProjects()
})

loadMoreButton.addEventListener("click", () => {
  showAll = true
  renderProjects()
})

renderFilters()
renderProjects()

/* ---------- Experience ---------- */
$("#experience-list").innerHTML = experience
  .map(
    (job) => `
    <li class="job reveal">
      <div class="job__meta">
        <span class="job__period">${escape(job.period)}</span>
        ${job.via ? `<span class="job__via">${escape(job.via)}</span>` : ""}
      </div>
      <div class="job__body">
        <h3>${escape(job.role)} <span class="job__at">@ ${escape(job.company)}</span></h3>
        <p>${escape(job.summary)}</p>
        <ul class="tags tags--subtle" aria-label="Stack">${job.tags.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>
      </div>
    </li>`
  )
  .join("")

/* ---------- Reveal on scroll ---------- */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches
if (!reduceMotion && "IntersectionObserver" in window) {
  root.classList.add("js-reveal")
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          io.unobserve(entry.target)
        }
      }),
    { threshold: 0.12 }
  )
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el))
}

/* ---------- Header state ---------- */
const header = $(".site-header")
const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 10)
addEventListener("scroll", onScroll, { passive: true })
onScroll()

/* ---------- Outbound link tracking ---------- */
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='http']")
  if (link && typeof gtag === "function") {
    gtag("event", "click", { event_category: "outbound", event_label: link.href, transport_type: "beacon" })
  }
})

$("#year").textContent = new Date().getFullYear()
