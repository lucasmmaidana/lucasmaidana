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

// The two full-body memojis. still: a transparent WebP, shown at once and to
// anyone who asks for reduced motion. clip: an H.264 MP4 with the colour
// (premultiplied) in its top half and the alpha as grey in the bottom half,
// recombined in WebGL by the page script; its first frame matches the still.
// Both come from Gemini green-screen videos via scripts/memoji-clip.py.
// dx: how far to shift the figure sideways, in % of its own width, so the
// body (not the whole picture, laptop included) sits in the middle.
const FIGURES = {
  actor: { still: "/img/hub/actor.webp", w: 413, h: 560 },
  eng: { still: "/img/hub/eng.webp", w: 264, h: 560, dx: -13, clip: "/video/hub-eng.mp4" },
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
    actor: { href: `${MAIN}/actor/`, title: "Actor", sub: "Teatro, reels y formación" },
    eng: { href: `${MAIN}/`, title: "Ingeniero", sub: "Frontend, proyectos y CV" },
  },
  en: {
    lang: "en",
    path: "/en",
    other: { lang: "es", href: "/", label: "ES", name: "Español" },
    title: "Lucas Maidana, actor and information systems engineer",
    description: "Lucas Maidana, actor and information systems engineer in Corrientes, Argentina. Pick his acting or engineering portfolio.",
    choose: "Pick a portfolio",
    actor: { href: `${MAIN}/actor/en/`, title: "Actor", sub: "Theatre, reels and training" },
    eng: { href: `${MAIN}/`, title: "Engineer", sub: "Frontend, projects and resume" },
  },
}

const half = (side, c) => {
  const f = FIGURES[side]
  return `<a class="hub__half hub__half--${side}" href="${c[side].href}" data-side="${side}">
          <span class="hub__label">
            <span class="hub__title">${c[side].title}</span>
            <span class="hub__sub">${c[side].sub}</span>
          </span>
          <span class="hub__figure" style="aspect-ratio: ${f.w} / ${f.h}${f.dx ? `; --dx: ${f.dx}%` : ""}">
            <img src="${IMG(f.still)}" alt="" width="${f.w}" height="${f.h}" decoding="async" />${
              f.clip ? `\n            <canvas width="${f.w}" height="${f.h}" data-clip="${IMG(f.clip)}"></canvas>` : ""
            }
          </span>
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
        touched = true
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
      // Animated figures: the MP4 carries colour on top and alpha below; WebGL
      // puts them back together on a transparent canvas. Until the first frame
      // is drawn (or without WebGL, or with reduced motion) the still shows.
      const playClip = (canvas) => {
        const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true })
        if (!gl) return
        const shader = (type, src) => {
          const s = gl.createShader(type)
          gl.shaderSource(s, src)
          gl.compileShader(s)
          return s
        }
        const prog = gl.createProgram()
        gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}"))
        gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D t;varying vec2 uv;void main(){vec3 c=texture2D(t,vec2(uv.x,min(uv.y*.5,.499))).rgb;float a=texture2D(t,vec2(uv.x,max(.5+uv.y*.5,.501))).r;gl_FragColor=vec4(c,a);}"))
        gl.linkProgram(prog)
        gl.useProgram(prog)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(prog, "p")
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        ;[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE))
        ;[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR))
        const video = document.createElement("video")
        video.muted = true
        video.loop = true
        video.playsInline = true
        video.setAttribute("playsinline", "")
        video.setAttribute("aria-hidden", "true")
        video.className = "hub__clip-src"
        video.src = canvas.dataset.clip
        canvas.after(video)
        const draw = () => {
          if (video.readyState >= 2) {
            if (canvas.width !== video.videoWidth) {
              canvas.width = video.videoWidth
              canvas.height = video.videoHeight / 2
              gl.viewport(0, 0, canvas.width, canvas.height)
            }
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            canvas.parentElement.classList.add("is-live")
          }
          if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(draw)
          else requestAnimationFrame(draw)
        }
        video.addEventListener("playing", draw, { once: true })
        // Play only while the split is on screen.
        new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause())).observe(split)
      }
      if (!still.matches) split.querySelectorAll("canvas[data-clip]").forEach(playClip)

      // Every few seconds the seam leans to one side and springs back, to say
      // "this slides". It alternates sides and stops for good once the visitor
      // touches, drags or points at the split. Not with reduced motion.
      let touched = false
      let onScreen = false
      new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.5 }).observe(split)
      split.addEventListener("pointerenter", () => (touched = true))
      split.addEventListener("focusin", () => (touched = true))
      let side = 1
      const nudge = () => {
        if (touched || leaving || still.matches || !onScreen || document.hidden) return
        split.classList.add("is-nudging")
        const steps = [50 + 7 * side, 50 - 2 * side, 50]
        steps.forEach((n, i) => setTimeout(() => !touched && !leaving && set(n), i * 260))
        setTimeout(() => {
          split.classList.remove("is-nudging")
          if (!touched && !leaving) split.style.removeProperty("--split")
        }, steps.length * 260)
        side = -side
      }
      setTimeout(() => {
        nudge()
        setInterval(nudge, 5000)
      }, 2200)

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
