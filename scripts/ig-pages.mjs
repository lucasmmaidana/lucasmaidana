/**
 * Builds the Instagram bio page served at ig.lucasmaidana.me:
 *   ig/index.html (Spanish, the default) and ig/en.html (English).
 * Edit the data below and run:  node scripts/ig-pages.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs"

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
const plays = [
  { title: "Corsarios", year: 2026, img: "corsarios", url: "https://corrientesteatral.com.ar/obras/corsarios", role: { es: "Jim Hawkins", en: "Jim Hawkins" } },
  { title: "Che Amoa Memé", year: 2026, img: "che-amoa-meme", reel: "che-amoa-meme", url: "https://corrientesteatral.com.ar/obras/che-amoa-meme", role: { es: "Pochy", en: "Pochy" } },
  { title: "Tajy", year: 2026, img: "tajy", reel: "tajy", url: "https://corrientesteatral.com.ar/obras/tajy", role: { es: "Sr. Building", en: "Mr. Building" } },
  { title: "Ochenteros", year: 2025, img: "ochenteros", role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
  { title: "Mi circo", year: 2024, img: "mi-circo", reel: "mi-circo", role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
]

const t = {
  es: {
    lang: "es",
    other: { lang: "en", href: "/en", label: "EN", name: "English" },
    path: "/",
    title: "Lucas Maidana, actor e ingeniero en sistemas de información",
    description: "Experiencia en teatro, formación actoral y links de Lucas Maidana, actor e ingeniero en sistemas de información en Corrientes, Argentina.",
    lead: "Actor e ingeniero en sistemas de información en Corrientes, Argentina.",
    portfolio: { label: "Portfolio de ingeniero", sub: "Proyectos, experiencia y CV" },
    theatreTitle: "Experiencia en teatro",
    sheet: "Ver ficha de la obra",
    reel: "Ver reel",
    close: "Cerrar",
    reelOf: (p) => `Reel de ${p.title}`,
    with: "Fundación Skené",
    trainingTitle: "Formación actoral",
    training: "Taller de formación actoral integral para adultos",
    since: "2024 – presente",
    photo: (p) => (p.ensemble ? `Lucas en ${p.title}` : `Lucas en ${p.title}, como ${p.role.es}`),
    footer: "Ver mi portfolio de ingeniero",
  },
  en: {
    lang: "en",
    other: { lang: "es", href: "/", label: "ES", name: "Español" },
    path: "/en",
    title: "Lucas Maidana, actor and information systems engineer",
    description: "Theatre experience, acting training and links of Lucas Maidana, actor and information systems engineer in Corrientes, Argentina.",
    lead: "Actor and information systems engineer in Corrientes, Argentina.",
    portfolio: { label: "Engineering portfolio", sub: "Projects, experience and resume" },
    theatreTitle: "Theatre experience",
    sheet: "See the play's page",
    reel: "Watch reel",
    close: "Close",
    reelOf: (p) => `${p.title} reel`,
    with: "Fundación Skené",
    trainingTitle: "Acting training",
    training: "Comprehensive acting workshop for adults",
    since: "2024 – present",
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
    <link rel="stylesheet" href="/styles.css" />
    <link rel="stylesheet" href="/ig/ig.css" />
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
          <span class="ig__link-label">${c.portfolio.label}</span>
          <span class="ig__link-sub">${c.portfolio.sub}</span>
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
        </section>
      </div>

      <section aria-labelledby="theatre-title">
        <h2 id="theatre-title">${c.theatreTitle}</h2>
        <ol class="ig__stack">
${plays
  .map(
    (p, i) => `          <li class="ig__card" style="--i: ${i}">
            ${
              p.reel
                ? `<a class="ig__card-media" href="/video/${p.reel}.mp4" data-reel="${p.reel}" data-label="${c.reelOf(p)}" tabindex="-1" aria-hidden="true">
              <img src="/img/teatro/${p.img}.webp" alt="" width="800" height="1000"${i > 1 ? ' loading="lazy"' : ""} decoding="async" />
              <video muted loop playsinline preload="none" data-autoplay="/video/${p.reel}.mp4"></video>
            </a>`
                : `<div class="ig__card-media">
              <img src="/img/teatro/${p.img}.webp" alt="${c.photo(p)}" width="800" height="1000"${i > 1 ? ' loading="lazy"' : ""} decoding="async" />
            </div>`
            }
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
      const update = () => {
        depth()
        cards.forEach((card, i) => {
          const clip = card.querySelector("video[data-autoplay]")
          if (!clip) return
          const next = cards[i + 1]
          const covered = next && next.getBoundingClientRect().top < card.getBoundingClientRect().top + card.offsetHeight * 0.5
          if (inView.has(card) && !covered && !stillPlease.matches && !dialog.open) {
            if (!clip.src) {
              clip.addEventListener("playing", () => clip.parentElement.classList.add("is-playing"), { once: true })
              clip.src = clip.dataset.autoplay
            }
            clip.play().catch(() => {})
          } else {
            clip.pause()
          }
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
    </script>
  </body>
</html>
`

mkdirSync(new URL("../ig/", import.meta.url), { recursive: true })
writeFileSync(new URL("../ig/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../ig/en.html", import.meta.url), page(t.en))
console.log("Wrote ig/index.html and ig/en.html")
