/**
 * Builds the Instagram bio page served at ig.lucasmaidana.me:
 *   ig/index.html (Spanish, the default) and ig/en.html (English).
 * Edit the data below and run:  node scripts/ig-pages.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs"

const SITE = "https://ig.lucasmaidana.me"

// Newest first.
const plays = [
  { title: "Corsarios", year: 2026, img: "corsarios", role: { es: "Jim Hawkins", en: "Jim Hawkins" } },
  { title: "Che Amoa Memé", year: 2026, img: "che-amoa-meme", role: { es: "Pochy", en: "Pochy" } },
  { title: "Tajy", year: 2026, img: "tajy", role: { es: "Sr. Building", en: "Mr. Building" } },
  { title: "Ochenteros", year: 2025, img: "ochenteros", role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
  { title: "Mi circo", year: 2024, img: "mi-circo", role: { es: "Ensamble", en: "Ensemble" }, ensemble: true },
]

const t = {
  es: {
    lang: "es",
    other: { lang: "en", href: "/en", label: "EN", name: "English" },
    path: "/",
    title: "Lucas Maidana, actor y desarrollador frontend",
    description: "Obras, formación actoral y links de Lucas Maidana: actor en Fundación Skené y desarrollador frontend en Corrientes, Argentina.",
    lead: "Actor y desarrollador frontend en Corrientes, Argentina.",
    links: [
      { href: "https://www.lucasmaidana.me/", label: "Portfolio de desarrollo", sub: "Proyectos, experiencia y CV" },
      { href: "https://corrientesteatral.com.ar/", label: "Corrientes Teatral", sub: "La cartelera de teatro de Corrientes, hecha por mí" },
      { href: "https://www.instagram.com/skene.teatro/", label: "Fundación Skené", sub: "@skene.teatro" },
    ],
    playsTitle: "Obras",
    as: "como",
    with: "Fundación Skené",
    trainingTitle: "Formación",
    training: "Taller de formación actoral integral para adultos",
    since: "2024 – presente",
    photo: (p) => (p.ensemble ? `Lucas en ${p.title}` : `Lucas en ${p.title}, como ${p.role.es}`),
    footer: "Ver mi portfolio de desarrollo",
  },
  en: {
    lang: "en",
    other: { lang: "es", href: "/", label: "ES", name: "Español" },
    path: "/en",
    title: "Lucas Maidana, actor and frontend developer",
    description: "Plays, acting training and links of Lucas Maidana: actor at Fundación Skené and frontend developer in Corrientes, Argentina.",
    lead: "Actor and frontend developer in Corrientes, Argentina.",
    links: [
      { href: "https://www.lucasmaidana.me/", label: "Developer portfolio", sub: "Projects, experience and resume" },
      { href: "https://corrientesteatral.com.ar/", label: "Corrientes Teatral", sub: "The theatre listings of Corrientes, built by me" },
      { href: "https://www.instagram.com/skene.teatro/", label: "Fundación Skené", sub: "@skene.teatro" },
    ],
    playsTitle: "Plays",
    as: "as",
    with: "Fundación Skené",
    trainingTitle: "Training",
    training: "Comprehensive acting workshop for adults",
    since: "2024 – present",
    photo: (p) => (p.ensemble ? `Lucas in ${p.title}` : `Lucas in ${p.title}, as ${p.role.en}`),
    footer: "See my developer portfolio",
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
      <header class="ig__head">
        <a class="ig__lang" href="${c.other.href}" hreflang="${c.other.lang}" lang="${c.other.lang}" aria-label="${c.other.name}">${c.other.label}</a>
        <img class="ig__avatar" src="/img/teatro/avatar.webp" alt="" width="320" height="320" />
        <h1>Lucas Maidana</h1>
        <p class="ig__lead">${c.lead}</p>
      </header>

      <ul class="ig__links">
${c.links
  .map(
    (l) => `        <li>
          <a href="${l.href}" target="_blank" rel="noopener">
            <span class="ig__link-label">${l.label}</span>
            <span class="ig__link-sub">${l.sub}</span>
          </a>
        </li>`
  )
  .join("\n")}
      </ul>

      <section aria-labelledby="plays-title">
        <h2 id="plays-title">${c.playsTitle}</h2>
        <ul class="ig__plays">
${plays
  .map(
    (p, i) => `          <li class="ig__play">
            <img src="/img/teatro/${p.img}.webp" alt="${c.photo(p)}" width="800" height="1000"${i > 1 ? ' loading="lazy"' : ""} decoding="async" />
            <h3>${p.title}</h3>
            <p>${p.ensemble ? p.role[c.lang] : `${c.as} ${p.role[c.lang]}`}<br /><span class="ig__meta">${p.year}, ${c.with}</span></p>
          </li>`
  )
  .join("\n")}
        </ul>
      </section>

      <section aria-labelledby="training-title">
        <h2 id="training-title">${c.trainingTitle}</h2>
        <div class="ig__training">
          <h3>${c.training}</h3>
          <p><a href="https://www.instagram.com/skene.teatro/" target="_blank" rel="noopener">Fundación Skené</a>, ${c.since}</p>
        </div>
      </section>

      <footer class="ig__foot">
        <a class="btn btn--ghost" href="https://www.lucasmaidana.me/" target="_blank" rel="noopener">${c.footer}</a>
      </footer>
    </main>
  </body>
</html>
`

mkdirSync(new URL("../ig/", import.meta.url), { recursive: true })
writeFileSync(new URL("../ig/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../ig/en.html", import.meta.url), page(t.en))
console.log("Wrote ig/index.html and ig/en.html")
