/**
 * Builds the theatre log served at www.lucasmaidana.me/actor/bitacora:
 *   actor/bitacora/index.html (Spanish) and actor/en/bitacora/index.html (English).
 * Add a show to `log` below and run:  node scripts/bitacora.mjs
 *
 * Posters live in img/bitacora/: <slug>.webp is the whole poster (opened in the
 * lightbox, never cropped) and <slug>-thumb.webp a 600x400 crop on the title.
 */
import { writeFileSync, readFileSync, mkdirSync } from "node:fs"
import { createHash } from "node:crypto"

const SITE = "https://www.lucasmaidana.me"
const v = (path) => createHash("sha1").update(readFileSync(new URL(".." + path, import.meta.url))).digest("hex").slice(0, 8)
const CSS = { site: "/styles.css?v=" + v("/styles.css"), log: "/ig/bitacora.css?v=" + v("/ig/bitacora.css") }

// Shows seen, any order: the page sorts them newest first.
// date: "YYYY-MM". stars: 0 to 5, halves allowed. poster (optional): slug in
// img/bitacora with its full size; without one the card shows the title.
const log = [
  { title: "Tootsie", venue: "Teatro Lola Membrives", date: "2023-05", stars: 2, poster: { slug: "tootsie", w: 1600, h: 900 } },
  { title: "Querido Evan Hansen", venue: "Teatro Metropolitan", date: "2023-05", stars: 5, poster: { slug: "querido-evan", w: 1440, h: 500 } },
  { title: "Querido Evan Hansen", venue: "Teatro Maipo", date: "2024-03", stars: 5, again: true, poster: { slug: "querido-evan", w: 1440, h: 500 } },
  { title: "Casi normales", venue: "Teatro Metropolitan", date: "2024-09", stars: 3, poster: { slug: "casi-normales", w: 480, h: 360 } },
  { title: "Tick, tick... boom!", venue: "Paseo La Plaza", date: "2023-05", stars: 5, poster: { slug: "tick-tick-boom", w: 500, h: 628 } },
  { title: "Papá por siempre", venue: "Teatro Liceo", date: "2026-02", stars: 3, poster: { slug: "papa-por-siempre", w: 1440, h: 500 } },
  { title: "Cuando Frank conoció a Carlitos", venue: "Teatro Multitabarís", date: "2026-03", stars: 5, poster: { slug: "cuando-frank-conocio-a-carlitos", w: 807, h: 360 } },
  { title: "Company", venue: "Teatro El Nacional", date: "2026-03", stars: 5, poster: { slug: "company", w: 1440, h: 500 } },
  { title: "Anastasia", venue: "Teatro Astral", date: "2026-05", stars: 5, poster: { slug: "anastasia", w: 1440, h: 500 } },
  { title: "Annie", venue: "Teatro Broadway", date: "2026-05", stars: 4, poster: { slug: "annie", w: 1440, h: 500 } },
  { title: "Invasiones I", venue: "Teatro San Martín", date: "2026-05", stars: 4.5, poster: { slug: "invasiones-i", w: 960, h: 400 } },
  { title: "Hairspray", venue: "Teatro Coliseo", date: "2026-05", stars: 5, poster: { slug: "hairspray", w: 960, h: 400 } },
  { title: "Esperando la carroza", venue: "Teatro Broadway", date: "2025-03", stars: 2.5, poster: { slug: "esperando-la-carroza", w: 1440, h: 500 } },
  { title: "La ballena", venue: "Teatro Juan de Vera", date: "2026-04", stars: 4, poster: { slug: "la-ballena", w: 800, h: 1423 } },
  { title: "Se necesita un cadáver", venue: "Sociedad Libanesa de Corrientes", date: "2026-08", stars: 4.5, poster: { slug: "se-necesita-un-cadaver", w: 1024, h: 683 } },
  { title: "Teresita, una vida de mierda", venue: "Espacio Mariño", date: "2026-08", stars: 4.5, poster: { slug: "teresita", w: 800, h: 909 } },
  { title: "El hombre inesperado", venue: "Teatro Juan de Vera", date: "2026-09", stars: 2.5, poster: { slug: "el-hombre-inesperado", w: 1000, h: 1333 } },
  { title: "El cuarto de Verónica", venue: "Teatro Juan de Vera", date: "2026-10", stars: 4, poster: { slug: "el-cuarto-de-veronica", w: 800, h: 800 } },
]

const MONTHS = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
}

const t = {
  es: {
    lang: "es",
    path: "/actor/bitacora/",
    home: "/actor/",
    other: { lang: "en", href: "/actor/en/bitacora/", label: "EN", name: "English" },
    title: "Bitácora de teatro, Lucas Maidana",
    description: "Las obras de teatro que Lucas Maidana fue a ver, con su puntaje.",
    back: "Lucas Maidana",
    heading: "Bitácora de teatro",
    platea: "Lucas de espaldas, sentado en una butaca roja, aplaudiendo hacia el escenario con el telón abierto",
    lead: "Las obras que fui a ver, de la más reciente a la más vieja.",
    count: (n) => `${n} ${n === 1 ? "función" : "funciones"}`,
    month: (d) => {
      const [y, m] = d.split("-")
      const name = MONTHS.es[Number(m) - 1]
      return name[0].toUpperCase() + name.slice(1) + " de " + y
    },
    stars: (n) => `${String(n).replace(".", ",")} de 5 estrellas`,
    again: "Segunda vez",
    poster: (e) => `Ver el póster de ${e.title}`,
    posterAlt: (e) => `Póster de ${e.title}`,
    close: "Cerrar",
  },
  en: {
    lang: "en",
    path: "/actor/en/bitacora/",
    home: "/actor/en/",
    other: { lang: "es", href: "/actor/bitacora/", label: "ES", name: "Español" },
    title: "Theatre log, Lucas Maidana",
    description: "The plays Lucas Maidana has been to see, with his rating.",
    back: "Lucas Maidana",
    heading: "Theatre log",
    platea: "Lucas from behind, sitting in a red seat, applauding towards the stage with the curtain open",
    lead: "The plays I went to see, newest first.",
    count: (n) => `${n} ${n === 1 ? "show" : "shows"}`,
    month: (d) => {
      const [y, m] = d.split("-")
      return MONTHS.en[Number(m) - 1] + " " + y
    },
    stars: (n) => `${n} out of 5 stars`,
    again: "Second time",
    poster: (e) => `See the ${e.title} poster`,
    posterAlt: (e) => `${e.title} poster`,
    close: "Close",
  },
}

const sorted = [...log].sort((a, b) => b.date.localeCompare(a.date))
const years = [...new Set(sorted.map((e) => e.date.slice(0, 4)))]

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>'

const star = (e, k) => (e.stars >= k + 1 ? ' class="is-on"' : e.stars > k ? ' class="is-half"' : "")
const entry = (e, c, n) => `            <li class="bit__entry">${
              e.poster
                ? `
              <button class="bit__poster" type="button" data-full="/img/bitacora/${e.poster.slug}.webp" data-w="${e.poster.w}" data-h="${e.poster.h}" data-alt="${c.posterAlt(e)}" aria-label="${c.poster(e)}">
                <img src="/img/bitacora/${e.poster.slug}-thumb.webp" alt="" width="600" height="400"${n > 1 ? ' loading="lazy"' : ""} decoding="async" />
              </button>`
                : `
              <div class="bit__ticket" aria-hidden="true"><span>${e.title}</span></div>`
            }
              <div class="bit__info">
                <p class="bit__when"><time datetime="${e.date}">${c.month(e.date)}</time>${e.again ? `<span class="bit__again">${c.again}</span>` : ""}</p>
                <h3>${e.title}</h3>
                <p class="bit__venue">${e.venue}</p>
                <p class="bit__stars" role="img" aria-label="${c.stars(e.stars)}">${Array.from({ length: 5 }, (_, k) => `<span${star(e, k)}>${STAR}</span>`).join("")}</p>
              </div>
            </li>`

const page = (c) => {
  let n = 0
  return `<!DOCTYPE html>
<html lang="${c.lang}" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${c.title}</title>
    <meta name="description" content="${c.description}" />
    <link rel="canonical" href="${SITE}${c.path}" />
    <link rel="alternate" hreflang="es" href="${SITE}/actor/bitacora/" />
    <link rel="alternate" hreflang="en" href="${SITE}/actor/en/bitacora/" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/actor/bitacora/" />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#0a0707" />
    <meta property="og:type" content="website" />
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
    <link rel="stylesheet" href="${CSS.log}" />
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
  <body class="bit">
    <svg width="0" height="0" aria-hidden="true" style="position: absolute">
      <linearGradient id="bit-half"><stop offset="50%" stop-color="var(--gold)" /><stop offset="50%" stop-color="var(--star-off)" /></linearGradient>
    </svg>
    <main class="bit__wrap">
      <header class="bit__head">
        <nav class="bit__nav">
          <a class="bit__back" href="${c.home}">${c.back}</a>
          <a class="bit__lang" href="${c.other.href}" hreflang="${c.other.lang}" lang="${c.other.lang}" aria-label="${c.other.name}">${c.other.label}</a>
        </nav>
        <h1>${c.heading}</h1>
        <p class="bit__lead">${c.lead}</p>
        <p class="bit__count">${c.count(log.length)}</p>
      </header>

${years
  .map(
    (y) => `      <section class="bit__year" aria-labelledby="y${y}">
        <h2 id="y${y}">${y}</h2>
        <ol class="bit__list">
${sorted
  .filter((e) => e.date.startsWith(y))
  .map((e) => entry(e, c, n++))
  .join("\n")}
        </ol>
      </section>`
  )
  .join("\n\n")}

      <dialog class="bit__lightbox" id="poster">
        <img alt="" />
        <form method="dialog"><button class="bit__close" type="submit">${c.close}</button></form>
      </dialog>
    </main>
    <footer class="bit__foot">
      <img
        src="/img/bitacora/platea-1600.webp"
        srcset="/img/bitacora/platea-800.webp 800w, /img/bitacora/platea-1600.webp 1600w"
        sizes="(min-width: 48rem) 48rem, 100vw"
        width="1600"
        height="900"
        alt="${c.platea}"
        loading="lazy"
        decoding="async"
      />
    </footer>
    <script>
      // Posters open whole in a lightbox; the list shows a crop on the title.
      const box = document.getElementById("poster")
      const big = box.querySelector("img")
      document.querySelectorAll(".bit__poster").forEach((button) => {
        button.addEventListener("click", () => {
          big.src = button.dataset.full
          big.width = button.dataset.w
          big.height = button.dataset.h
          big.alt = button.dataset.alt
          box.setAttribute("aria-label", button.dataset.alt)
          box.showModal()
        })
      })
      box.addEventListener("click", (event) => {
        if (event.target === box) box.close()
      })

      // Years and shows fade in and rise as they reach the screen. Without
      // scripting, or with reduced motion, they are simply there.
      if (matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
        const items = document.querySelectorAll(".bit__year h2, .bit__entry")
        document.body.classList.add("bit--reveal")
        const seen = new IntersectionObserver((entries) => {
          let n = 0
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            entry.target.style.transitionDelay = n++ * 80 + "ms"
            entry.target.classList.add("is-in")
            seen.unobserve(entry.target)
          })
        }, { rootMargin: "0px 0px -8% 0px" })
        items.forEach((item) => seen.observe(item))
      }
    </script>
  </body>
</html>
`
}

mkdirSync(new URL("../actor/en/bitacora/", import.meta.url), { recursive: true })
mkdirSync(new URL("../actor/bitacora/", import.meta.url), { recursive: true })
writeFileSync(new URL("../actor/bitacora/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../actor/en/bitacora/index.html", import.meta.url), page(t.en))
console.log("Wrote actor/bitacora/index.html and actor/en/bitacora/index.html")
