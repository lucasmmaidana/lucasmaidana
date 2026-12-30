/**
 * Builds the hub served at ig.lucasmaidana.me (the Instagram bio link):
 *   ig/index.html (Spanish, the default) and ig/en.html (English).
 * The same header as always, then the screen split in two: swipe right (or tap
 * the left half) for the actor page, swipe left (or tap the right half) for the
 * engineering portfolio.
 * Run:  node scripts/hub.mjs
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs"
import { createHash } from "node:crypto"

const v = (path) => createHash("sha1").update(readFileSync(new URL(".." + path, import.meta.url))).digest("hex").slice(0, 8)
const CSS = { site: "/styles.css?v=" + v("/styles.css"), ig: "/ig/ig.css?v=" + v("/ig/ig.css"), hub: "/ig/hub.css?v=" + v("/ig/hub.css") }
const IMG = (path) => path + "?v=" + v(path)

const SITE = "https://ig.lucasmaidana.me"
const MAIN = "https://www.lucasmaidana.me"

// The two figures. Stand-ins until the full-body animated memojis arrive:
// then point src at the animated WebP and still at its first frame.
const FIGURES = {
  actor: { src: "/img/lucas-memoji.webp", w: 800, h: 866 },
  eng: { src: "/img/teatro/memoji-laptop.webp", w: 376, h: 400 },
}

const FLAG_AR = `<svg class="ig__flag" viewBox="0 0 36 26" aria-hidden="true" focusable="false"><clipPath id="flag-ar"><rect width="36" height="26" rx="4"/></clipPath><g clip-path="url(#flag-ar)"><rect width="36" height="26" fill="#74acdf"/><rect y="8.67" width="36" height="8.67" fill="#fff"/><circle cx="18" cy="13" r="2.6" fill="#f6b40e" stroke="#85340a" stroke-width=".5"/></g></svg>`

const SOCIAL = [
  { href: "https://www.instagram.com/lucasmmaidana/", label: "Instagram", icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6"/></svg>' },
  { href: "https://www.linkedin.com/in/lucasmaidana/", label: "LinkedIn", icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V16M8 7.5v.01M12 16v-3.2c0-1.4 1-2.3 2.2-2.3s2 .9 2 2.3V16M12 10.5V16"/></svg>' },
]

const t = {
  es: {
    lang: "es",
    path: "/",
    other: { lang: "en", href: "/en", label: "EN", name: "English" },
    title: "Lucas Maidana, actor e ingeniero en sistemas de información",
    description: "Lucas Maidana, actor e ingeniero en sistemas de información en Corrientes, Argentina. Elegí su portfolio de actor o de ingeniero.",
    choose: "Elegí un portfolio",
    actor: { href: `${MAIN}/actor`, title: "Actor", sub: "Teatro, reels y formación" },
    eng: { href: `${MAIN}/`, title: "Ingeniero", sub: "Frontend, proyectos y CV" },
    hint: "Deslizá hacia un lado o tocá para entrar",
  },
  en: {
    lang: "en",
    path: "/en",
    other: { lang: "es", href: "/", label: "ES", name: "Español" },
    title: "Lucas Maidana, actor and information systems engineer",
    description: "Lucas Maidana, actor and information systems engineer in Corrientes, Argentina. Pick his acting or engineering portfolio.",
    choose: "Pick a portfolio",
    actor: { href: `${MAIN}/actor/en`, title: "Actor", sub: "Theatre, reels and training" },
    eng: { href: `${MAIN}/`, title: "Engineer", sub: "Frontend, projects and resume" },
    hint: "Swipe to a side or tap to enter",
  },
}

const half = (side, c) => {
  const f = FIGURES[side]
  return `<a class="hub__half hub__half--${side}" href="${c[side].href}" data-side="${side}">
          <span class="hub__label">
            <span class="hub__title">${c[side].title}</span>
            <span class="hub__sub">${c[side].sub}</span>
          </span>
          <img class="hub__figure" src="${IMG(f.src)}" alt="" width="${f.w}" height="${f.h}" decoding="async" />
        </a>`
}

const page = (c) => `<!DOCTYPE html>
<html lang="${c.lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${c.title}</title>
    <meta name="description" content="${c.description}" />
    <link rel="canonical" href="${SITE}${c.path}" />
    <link rel="alternate" hreflang="es" href="${SITE}/" />
    <link rel="alternate" hreflang="en" href="${SITE}/en" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/" />
    <meta name="color-scheme" content="dark light" />
    <meta name="theme-color" content="#0b1514" media="(prefers-color-scheme: dark)" />
    <meta name="theme-color" content="#f6f7f4" media="(prefers-color-scheme: light)" />
    <meta property="og:type" content="profile" />
    <meta property="og:title" content="${c.title}" />
    <meta property="og:description" content="${c.description}" />
    <meta property="og:url" content="${SITE}${c.path}" />
    <meta property="og:image" content="${MAIN}/img/teatro/og.jpg" />
    <meta property="og:locale" content="${c.lang === "es" ? "es_AR" : "en_US"}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Schibsted+Grotesk:wght@400;500;600&display=swap"
    />
    <link rel="stylesheet" href="${CSS.site}" />
    <link rel="stylesheet" href="${CSS.ig}" />
    <link rel="stylesheet" href="${CSS.hub}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-8P429N2KL8"></script>
    <script>
      window.dataLayer = window.dataLayer || []
      function gtag() {
        dataLayer.push(arguments)
      }
      gtag("js", new Date())
      gtag("config", "G-8P429N2KL8")
    </script>
  </head>
  <body class="ig hub">
    <main class="hub__wrap">
      <header class="ig__head">
        <a class="ig__lang" href="${c.other.href}" hreflang="${c.other.lang}" lang="${c.other.lang}" aria-label="${c.other.name}">${c.other.label}</a>
        <img class="ig__avatar" src="/img/profile.webp" alt="" width="320" height="320" />
        <h1>Lucas Maidana</h1>
        <p class="ig__lead">${FLAG_AR} Argentina</p>
      </header>
      <ul class="ig__social">
${SOCIAL.map((l) => `        <li><a href="${l.href}" target="_blank" rel="noopener">${l.icon}${l.label}</a></li>`).join("\n")}
      </ul>

      <nav class="hub__split" aria-label="${c.choose}">
        ${half("actor", c)}
        ${half("eng", c)}
        <span class="hub__knob" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg></span>
      </nav>
      <p class="hub__hint">${c.hint}</p>
    </main>
    <script>
      // Swipe right grows the actor half, swipe left the engineer half; past a
      // third of the way it fills the screen and opens that page. A tap does the
      // same. Without JS both halves are plain links.
      const split = document.querySelector(".hub__split")
      const still = matchMedia("(prefers-reduced-motion: reduce)")
      const set = (n) => split.style.setProperty("--split", n)
      let leaving = false
      const go = (side) => {
        if (leaving) return
        leaving = true
        const link = split.querySelector('[data-side="' + side + '"]')
        if (window.gtag) gtag("event", "hub_choose", { side })
        if (still.matches) return (location.href = link.href)
        split.classList.remove("is-dragging")
        split.classList.add("is-leaving", "is-" + side)
        set(side === "actor" ? 100 : 0)
        setTimeout(() => (location.href = link.href), 480)
      }
      let start = null
      let dragged = false
      split.addEventListener("pointerdown", (e) => {
        if (leaving || (e.pointerType === "mouse" && e.button !== 0)) return
        start = { x: e.clientX, y: e.clientY, id: e.pointerId }
        dragged = false
      })
      split.addEventListener("pointermove", (e) => {
        if (!start || e.pointerId !== start.id) return
        const dx = e.clientX - start.x
        if (!dragged) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return
          dragged = true
          split.setPointerCapture(e.pointerId)
          split.classList.add("is-dragging")
        }
        set(Math.min(92, Math.max(8, 50 + (dx / split.clientWidth) * 100)))
      })
      const release = (e) => {
        if (!start || e.pointerId !== start.id) return
        start = null
        if (!dragged) return
        split.classList.remove("is-dragging")
        const n = parseFloat(split.style.getPropertyValue("--split")) || 50
        if (n >= 62) go("actor")
        else if (n <= 38) go("eng")
        else split.style.removeProperty("--split")
      }
      split.addEventListener("pointerup", release)
      split.addEventListener("pointercancel", release)
      split.querySelectorAll(".hub__half").forEach((link) => {
        link.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
          e.preventDefault()
          if (!dragged) go(link.dataset.side)
          dragged = false
        })
        // Keep the browser's own link drag from stealing the swipe.
        link.addEventListener("dragstart", (e) => e.preventDefault())
      })
      // Coming back with the Back button shows the split again, not a full half.
      addEventListener("pageshow", (e) => {
        if (!e.persisted) return
        leaving = false
        split.classList.remove("is-leaving", "is-actor", "is-eng")
        split.style.removeProperty("--split")
      })
    </script>
  </body>
</html>
`

mkdirSync(new URL("../ig/", import.meta.url), { recursive: true })
writeFileSync(new URL("../ig/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../ig/en.html", import.meta.url), page(t.en))
console.log("Wrote ig/index.html and ig/en.html")
