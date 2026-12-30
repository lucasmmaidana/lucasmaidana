/**
 * Builds the Instagram bio page served at ig.lucasmaidana.me:
 *   ig/index.html (Spanish, the default) and ig/en.html (English).
 * Edit the data below and run:  node scripts/ig-pages.mjs
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs"
import { createHash } from "node:crypto"

// Stylesheet links carry a hash of the file, so each publish makes phones
// fetch the new CSS instead of a cached copy.
const v = (path) => createHash("sha1").update(readFileSync(new URL(".." + path, import.meta.url))).digest("hex").slice(0, 8)
const CSS = { site: "/styles.css?v=" + v("/styles.css"), ig: "/ig/ig.css?v=" + v("/ig/ig.css") }
// Images that get replaced under the same name carry their hash too, so a
// new version shows at once instead of after the week-long image cache.
const IMG = (path) => path + "?v=" + v(path)

// Argentine flag drawn in SVG, so it looks the same everywhere: Windows has
// no flag emoji and would show the letters "AR" instead.
const FLAG_AR = `<svg class="ig__flag" viewBox="0 0 36 26" aria-hidden="true" focusable="false"><clipPath id="flag-ar"><rect width="36" height="26" rx="4"/></clipPath><g clip-path="url(#flag-ar)"><rect width="36" height="26" fill="#74acdf"/><rect y="8.67" width="36" height="8.67" fill="#fff"/><circle cx="18" cy="13" r="2.6" fill="#f6b40e" stroke="#85340a" stroke-width=".5"/></g></svg>`

const SITE = "https://ig.lucasmaidana.me"

const SOCIAL = [
  { href: "https://www.instagram.com/lucasmmaidana/", label: "Instagram", icon: "instagram" },
  { href: "https://www.linkedin.com/in/lucasmaidana/", label: "LinkedIn", icon: "linkedin" },
]

const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V16M8 7.5v.01M12 16v-3.2c0-1.4 1-2.3 2.2-2.3s2 .9 2 2.3V16M12 10.5V16"/></svg>',
}

// Theatre credits, newest first. url: the play's page on Corrientes Teatral.
// reel: /video/<reel>.mp4 (H.264, 720 wide) with its poster at /img/teatro/reel-<reel>.webp.
// media: more slides for the card's carousel, after the main photo (or reel):
//   { img: "name" } for /img/teatro/name.webp (800x1000), { reel: "name" } for a reel.
const plays = [
  { title: "Corsarios", year: 2026, img: "corsarios", media: [2, 3, 4, 5, 6, 7, 8].map((n) => ({ img: `corsarios-${n}` })), url: "https://corrientesteatral.com.ar/obras/corsarios", role: { es: "Jim Hawkins", en: "Jim Hawkins" } },
  { title: "Che Amoa Memé", year: 2026, img: "che-amoa-meme", reel: "che-amoa-meme", media: [{ img: "che-amoa-meme-afiche" }], url: "https://corrientesteatral.com.ar/obras/che-amoa-meme", role: { es: "Pochy", en: "Pochy" } },
  { title: "Tajy", year: 2026, img: "tajy", reel: "tajy", media: [{ img: "tajy-afiche" }], url: "https://corrientesteatral.com.ar/obras/tajy", role: { es: "Sr. Building", en: "Mr. Building" } },
  { title: "Ochenteros", year: 2025, img: "ochenteros", media: [{ img: "ochenteros-2" }, { img: "ochenteros-3" }], role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
  { title: "Mi circo", year: 2024, img: "mi-circo", reel: "mi-circo", media: [{ img: "mi-circo-2" }], role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
]

const PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
const NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'

// The card's photo area: one slide, or a swipeable carousel with dots.
function carousel(p, i, c) {
  // With a reel, the main photo waits as a hidden second slide: the page script
  // shows it once the reel is playing in the first slide.
  const slides = [{ img: p.img, reel: p.reel, main: true }, ...(p.reel ? [{ img: p.img, later: true }] : []), ...(p.media || [])]
  const lazy = (n) => (i > 1 || n > 0 ? ' loading="lazy"' : "")
  const hide = (m) => (m.later ? " hidden" : "")
  const slide = (m, n) =>
    m.reel
      ? `<a class="ig__slide" href="/video/${m.reel}.mp4" data-reel="${m.reel}" data-label="${c.reelOf(p)}"${m.main ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${c.reelOf(p)}"`}>
                <img src="/img/teatro/${m.img || "reel-" + m.reel}.webp" alt="" width="800" height="1000"${lazy(n)} decoding="async" />
                <video muted loop playsinline preload="none" data-autoplay="/video/${m.reel}.mp4"></video>
              </a>`
      : `<div class="ig__slide"${hide(m)}>
                <img src="/img/teatro/${m.img}.webp" alt="${c.photo(p)}" width="800" height="1000"${lazy(n)} decoding="async" />
              </div>`
  if (slides.length === 1)
    return `<div class="ig__card-media">
            <div class="ig__slides">
              ${slide(slides[0], 0)}
            </div>
          </div>`
  const visible = slides.filter((m) => !m.later).length
  return `<div class="ig__card-media"${visible === 1 ? " data-single" : ""}>
            <div class="ig__slides"${visible > 1 ? ' tabindex="0"' : ""} role="group" aria-label="${c.gallery(p)}">
              ${slides.map(slide).join("\n              ")}
            </div>
            <span class="ig__count" aria-hidden="true">1/${visible}</span>
            <button class="ig__nav ig__nav--prev" type="button" tabindex="-1" aria-hidden="true" disabled>${PREV}</button>
            <button class="ig__nav ig__nav--next" type="button" tabindex="-1" aria-hidden="true">${NEXT}</button>
            <div class="ig__dots" aria-hidden="true">${slides.map((m, n) => `<span${n ? "" : ' class="is-on"'}${hide(m)}></span>`).join("")}</div>
          </div>`
}

const t = {
  es: {
    lang: "es",
    other: { lang: "en", href: "/en", label: "EN", name: "English" },
    path: "/",
    title: "Lucas Maidana, actor e ingeniero en sistemas de información",
    description: "Experiencia en teatro, formación actoral y links de Lucas Maidana, actor e ingeniero en sistemas de información en Corrientes, Argentina.",
    lead: `${FLAG_AR} Argentina`,
    portfolio: { label: "Portfolio de ingeniero", sub: "Proyectos, experiencia y CV" },
    theatreTitle: "Experiencia en teatro",
    sheet: "Ver ficha de la obra",
    reel: "Ver reel",
    close: "Cerrar",
    reelOf: (p) => `Reel de ${p.title}`,
    gallery: (p) => `Fotos de ${p.title}`,
    with: "Fundación Skené",
    trainingTitle: "Formación actoral",
    training: "Taller de formación actoral integral para adultos",
    since: "2024 – presente",
    log: { href: "/bitacora", label: "Bitácora de teatro", sub: "Las obras que fui a ver" },
    photo: (p) => (p.ensemble ? `Lucas en ${p.title}` : `Lucas en ${p.title}, como ${p.role.es}`),
    footer: "Ver mi portfolio de ingeniero",
  },
  en: {
    lang: "en",
    other: { lang: "es", href: "/", label: "ES", name: "Español" },
    path: "/en",
    title: "Lucas Maidana, actor and information systems engineer",
    description: "Theatre experience, acting training and links of Lucas Maidana, actor and information systems engineer in Corrientes, Argentina.",
    lead: `${FLAG_AR} Argentina`,
    portfolio: { label: "Engineering portfolio", sub: "Projects, experience and resume" },
    theatreTitle: "Theatre experience",
    sheet: "See the play's page",
    reel: "Watch reel",
    close: "Close",
    reelOf: (p) => `${p.title} reel`,
    gallery: (p) => `${p.title} photos`,
    with: "Fundación Skené",
    trainingTitle: "Acting training",
    training: "Comprehensive acting workshop for adults",
    since: "2024 – present",
    log: { href: "/en/bitacora", label: "Theatre log", sub: "The plays I went to see" },
    photo: (p) => (p.ensemble ? `Lucas in ${p.title}` : `Lucas in ${p.title}, as ${p.role.en}`),
    footer: "See my engineering portfolio",
  },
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
    <meta property="og:image" content="https://www.lucasmaidana.me/img/teatro/og.jpg" />
    <meta property="og:locale" content="${c.lang === "es" ? "es_AR" : "en_US"}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Schibsted+Grotesk:wght@400;500;600&display=swap"
    />
    <link rel="stylesheet" href="${CSS.site}" />
    <link rel="stylesheet" href="${CSS.ig}" />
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
  <body class="ig">
    <main class="ig__wrap">
      <div class="ig__side">
        <header class="ig__head">
          <a class="ig__lang" href="${c.other.href}" hreflang="${c.other.lang}" lang="${c.other.lang}" aria-label="${c.other.name}">${c.other.label}</a>
          <img class="ig__avatar" src="/img/profile.webp" alt="" width="320" height="320" />
          <h1>Lucas Maidana</h1>
          <p class="ig__lead">${c.lead}</p>
        </header>

        <a class="ig__primary" href="https://www.lucasmaidana.me/" target="_blank" rel="noopener">
          <img class="ig__face" src="${IMG("/img/teatro/memoji-laptop.webp")}" alt="" width="376" height="400" />
          <span class="ig__link-text">
            <span class="ig__link-label">${c.portfolio.label}</span>
            <span class="ig__link-sub">${c.portfolio.sub}</span>
          </span>
        </a>
        <ul class="ig__social">
  ${SOCIAL.map((l) => `        <li><a href="${l.href}" target="_blank" rel="noopener">${ICONS[l.icon]}${l.label}</a></li>`).join("\n")}
        </ul>

        <section aria-labelledby="training-title">
          <h2 id="training-title">${c.trainingTitle}</h2>
          <div class="ig__training">
            <h3>${c.training}</h3>
            <p>Fundación Skené, ${c.since}</p>
          </div>
          <a class="ig__log" href="${c.log.href}">
            <img class="ig__face" src="${IMG("/img/teatro/memoji-ticket.webp")}" alt="" width="315" height="360" loading="lazy" />
            <span class="ig__link-text">
              <span class="ig__log-title">${c.log.label}</span>
              <span class="ig__log-sub">${c.log.sub}</span>
            </span>
          </a>
        </section>
      </div>

      <section aria-labelledby="theatre-title">
        <h2 id="theatre-title">${c.theatreTitle}</h2>
        <ol class="ig__stack">
${plays
  .map(
    (p, i) => `          <li class="ig__card" style="--i: ${i}">
            ${carousel(p, i, c)}
            <div class="ig__card-body">
              <h3>${p.title}</h3>
              <p>${p.role[c.lang]} <span aria-hidden="true">·</span> <span class="ig__meta">${p.year}, ${c.with}</span></p>${
                p.reel || p.url
                  ? `
              <div class="ig__actions">${
                p.reel
                  ? `
                <a class="ig__reel" href="/video/${p.reel}.mp4" data-reel="${p.reel}" data-label="${c.reelOf(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>${c.reel}<span class="sr-only">: ${p.title}</span></a>`
                  : ""
              }${
                p.url
                  ? `
                <a class="ig__sheet" href="${p.url}" target="_blank" rel="noopener">${c.sheet}<span class="sr-only">: ${p.title}</span></a>`
                  : ""
              }
              </div>`
                  : ""
              }
            </div>
          </li>`
  )
  .join("\n")}
        </ol>
      </section>

      <dialog class="ig__dialog" id="reel-dialog">
        <video controls playsinline preload="none"></video>
        <form method="dialog"><button class="ig__close" type="submit">${c.close}</button></form>
      </dialog>

      <footer class="ig__foot">
        <a class="btn btn--ghost" href="https://www.lucasmaidana.me/" target="_blank" rel="noopener">${c.footer}</a>
      </footer>
    </main>
    <script>
      // Reels open in a dialog; without JS the link plays the file directly.
      const dialog = document.getElementById("reel-dialog")
      const video = dialog.querySelector("video")
      document.querySelectorAll("[data-reel]").forEach((link) => {
        link.addEventListener("click", (event) => {
          event.preventDefault()
          const name = link.dataset.reel
          video.poster = "/img/teatro/reel-" + name + ".webp"
          video.src = "/video/" + name + ".mp4"
          dialog.setAttribute("aria-label", link.dataset.label)
          document.querySelectorAll("video[data-autoplay]").forEach((clip) => clip.pause())
          dialog.showModal()
          video.play().catch(() => {})
          if (window.gtag) gtag("event", "play_reel", { reel: name })
        })
      })
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close()
      })
      dialog.addEventListener("close", () => {
        video.pause()
        video.removeAttribute("src")
        video.load()
      })

      // Carousels: swipe, arrow keys or the arrow buttons; dots and count follow.
      const visibleSlides = (track) => [...track.children].filter((slide) => !slide.hidden)
      const current = (track) => {
        const list = visibleSlides(track)
        return list[Math.round(track.scrollLeft / track.clientWidth)] || list[0]
      }
      document.querySelectorAll(".ig__slides").forEach((track) => {
        const box = track.parentElement
        const count = box.querySelector(".ig__count")
        if (!count) return
        const prev = box.querySelector(".ig__nav--prev")
        const next = box.querySelector(".ig__nav--next")
        let shown = 0
        const sync = (force) => {
          const total = visibleSlides(track).length
          const n = Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)))
          if (n === shown && force !== true) return
          shown = n
          box.querySelectorAll(".ig__dots span:not([hidden])").forEach((dot, k) => dot.classList.toggle("is-on", k === n))
          count.textContent = n + 1 + "/" + total
          prev.disabled = n === 0
          next.disabled = n === total - 1
          update()
        }
        track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true })
        prev.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth }))
        next.addEventListener("click", () => track.scrollBy({ left: track.clientWidth }))
        // Once the reel plays, its photo becomes the second slide.
        box.revealPhoto = () => {
          box.querySelectorAll("[hidden]").forEach((el) => (el.hidden = false))
          if (box.hasAttribute("data-single")) {
            box.removeAttribute("data-single")
            track.tabIndex = 0
          }
          sync(true)
        }
      })

      // Card reels: muted autoplay while the card is on screen and not covered by
      // the next card. Skipped when the visitor asks for reduced motion.
      const stillPlease = matchMedia("(prefers-reduced-motion: reduce)")
      const cards = [...document.querySelectorAll(".ig__card")]
      const inView = new Set()
      // Depth: each card shrinks a little for every card that slides over it,
      // so the pile reads as cards stacked away from the viewer.
      const stacked = () => getComputedStyle(cards[0]).position === "sticky"
      const depth = () => {
        if (!stacked()) return cards.forEach((card) => card.style.removeProperty("--depth"))
        const tops = cards.map((card) => card.getBoundingClientRect().top)
        cards.forEach((card, i) => {
          const pin = parseFloat(getComputedStyle(card).top)
          let d = 0
          for (let j = i + 1; j < cards.length; j++) {
            const pinJ = parseFloat(getComputedStyle(cards[j]).top)
            d += Math.min(1, Math.max(0, 1 - (tops[j] - pinJ) / card.offsetHeight))
          }
          card.style.setProperty("--depth", d.toFixed(3))
        })
      }
      // Parallax: the first photo of each card drifts a little slower than the
      // page, so it lags behind the frame as the card scrolls past.
      const media = cards.map((card) => card.querySelector(".ig__card-media"))
      const parallax = () => {
        const vh = innerHeight
        media.forEach((box) => {
          if (stillPlease.matches) return box.style.removeProperty("--px")
          const r = box.getBoundingClientRect()
          if (r.bottom < -vh || r.top > 2 * vh) return
          const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh))
          box.style.setProperty("--px", (-p * r.height * 0.06).toFixed(1) + "px")
        })
      }
      const update = () => {
        parallax()
        depth()
        cards.forEach((card, i) => {
          const next = cards[i + 1]
          const covered = next && next.getBoundingClientRect().top < card.getBoundingClientRect().top + card.offsetHeight * 0.5
          const live = inView.has(card) && !covered && !stillPlease.matches && !dialog.open
          const shown = current(card.querySelector(".ig__slides"))
          card.querySelectorAll("video[data-autoplay]").forEach((clip) => {
            if (live && clip.parentElement === shown) {
              if (!clip.src) {
                clip.addEventListener(
                  "playing",
                  () => {
                    clip.parentElement.classList.add("is-playing")
                    const box = clip.closest(".ig__card-media")
                    if (box.revealPhoto) box.revealPhoto()
                  },
                  { once: true }
                )
                clip.src = clip.dataset.autoplay
              }
              clip.play().catch(() => {})
            } else {
              clip.pause()
            }
          })
        })
      }
      const watcher = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)))
          update()
        },
        { threshold: 0.4 }
      )
      cards.forEach((card) => watcher.observe(card))
      let queued = false
      addEventListener("scroll", () => {
        if (queued) return
        queued = true
        requestAnimationFrame(() => {
          queued = false
          update()
        })
      }, { passive: true })
      stillPlease.addEventListener("change", update)
      addEventListener("resize", update)
      dialog.addEventListener("close", update)

      // Desktop: the left column is held in place, but when it is taller than
      // the screen it first scrolls until its last link shows, then holds.
      const side = document.querySelector(".ig__side")
      const fitSide = () => {
        const gap = 56
        const top = Math.min(gap, innerHeight - side.offsetHeight - gap / 2)
        side.style.setProperty("--side-top", top + "px")
      }
      new ResizeObserver(fitSide).observe(side)
      addEventListener("resize", fitSide)
    </script>
  </body>
</html>
`

mkdirSync(new URL("../ig/", import.meta.url), { recursive: true })
writeFileSync(new URL("../ig/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../ig/en.html", import.meta.url), page(t.en))
console.log("Wrote ig/index.html and ig/en.html")
