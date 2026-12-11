import projects from "./projects.js"
import { escape, placeholder, projectCard, filterTags } from "./render.js"

const INITIAL_PROJECTS = 5

const $ = (sel, root = document) => root.querySelector(sel)
const root = document.documentElement

/* ---------- Theme ---------- */
$(".theme-toggle").addEventListener("click", () => {
  const current = root.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  const next = current === "light" ? "dark" : "light"
  root.dataset.theme = next
  try {
    localStorage.setItem("theme", next)
  } catch (e) {}
})

/* ---------- Projects ----------
   The full list is prerendered in index.html (good for SEO and no-JS).
   Here we only add filtering and the "show all" behaviour. */
const projectsEl = $("#projects-list")
const filtersEl = $(".filters")
const loadMoreButton = $("#loadMoreProjects")
let activeFilter = "All"
let showAll = false

function renderProjects() {
  const filtered = activeFilter === "All" ? projects : projects.filter((p) => p.stack.includes(activeFilter))
  const visible = showAll || activeFilter !== "All" ? filtered : filtered.slice(0, INITIAL_PROJECTS)
  projectsEl.innerHTML = visible.map(projectCard).join("")
  loadMoreButton.hidden = visible.length >= filtered.length
  watchImages()
}

function renderFilters() {
  filtersEl.innerHTML = ["All", ...filterTags(projects)].map((t) => `<button type="button" aria-pressed="${t === activeFilter}">${escape(t)}</button>`).join("")
}

function watchImages() {
  projectsEl.querySelectorAll("img").forEach((img) => {
    const fallback = () => (img.src = placeholder(img.dataset.name))
    if (img.complete && img.naturalWidth === 0 && img.src) fallback()
    else img.addEventListener("error", fallback, { once: true })
  })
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

/* ---------- Reveal on scroll ---------- */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches
if (!reduceMotion && "IntersectionObserver" in window) {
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
  const targets = document.querySelectorAll(".reveal")
  // only hide what is below the fold, so nothing visible "flashes"
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) el.classList.add("reveal--pending")
    io.observe(el)
  })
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
