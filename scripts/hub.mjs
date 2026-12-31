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
  actor: { still: "/img/hub/actor.webp", w: 382, h: 560, dx: 10.1,
    // A still of the figure braced against the wall, for when the seam
    // crowds it. Placement from scripts/memoji-pose.py.
    poses: { hold: { left: -3.41, top: 8.55, width: 76.44, height: 90.54, smear: { left: -8.38, width: 86.39 } } }, clip: "/video/hub-actor.mp4", variants: { prank: "/video/hub-actor-prank.mp4", spot: "/video/hub-actor-spot.mp4" } },
  eng: { still: "/img/hub/eng.webp", w: 304, h: 560, dx: -4.9,
    poses: { hold: { left: 4.59, top: 5.93, width: 92.43, height: 93.39, smear: { left: -0.34, width: 102.3 } } }, clip: "/video/hub-eng.mp4", variants: { prank: "/video/hub-eng-prank.mp4", spot: "/video/hub-eng-spot.mp4" } },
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
            <img class="hub__still" src="${IMG(f.still)}" alt="" width="${f.w}" height="${f.h}" fetchpriority="high" />${Object.entries(f.poses || {})
              .map(
                ([pose, b]) => `\n            <span class="hub__brace">
              <img class="hub__pose hub__pose--smear" data-src="${IMG(`/img/hub/${side}-${pose}-smear.webp`)}" alt="" style="left: ${b.smear.left}%; top: ${b.top}%; width: ${b.smear.width}%; height: ${b.height}%" />
              <img class="hub__pose" data-src="${IMG(`/img/hub/${side}-${pose}.webp`)}" alt="" style="left: ${b.left}%; top: ${b.top}%; width: ${b.width}%; height: ${b.height}%" />
            </span>`,
              )
              .join("")}${
              f.clip ? `\n            <canvas width="${f.w}" height="${f.h}" data-side="${side}" data-clip="${IMG(f.clip)}"${f.variants ? ` data-variants='${JSON.stringify(Object.fromEntries(Object.entries(f.variants).map(([k, p]) => [k, IMG(p)])))}'` : ""}></canvas>` : ""
            }
          </span>
        </a>`
}

const page = (c) => `<!DOCTYPE html>
<html lang="${c.lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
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
      <div class="hub__top">
      <header class="ig__head">
        <a class="ig__lang" href="${c.other.href}" hreflang="${c.other.lang}" lang="${c.other.lang}" aria-label="${c.other.name}">${c.other.label}</a>
        <img class="ig__avatar" src="/img/profile.webp" alt="" width="320" height="320" />
        <h1>Lucas Maidana</h1>
        <p class="ig__lead">${FLAG_AR} Argentina</p>
      </header>
      <ul class="ig__social">
${SOCIAL.map((l) => `        <li><a href="${l.href}" target="_blank" rel="noopener">${l.icon}${l.label}</a></li>`).join("\n")}
      </ul>
      </div>

      <nav class="hub__split" aria-label="${c.choose}">
        ${half("actor", c)}
        ${half("eng", c)}
        <span class="hub__knob" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg></span>
      </nav>
    </main>
    <script>
      // The split is one number, s: the share of the width the actor half
      // takes (50 at rest, 100 = actor fills it, 0 = engineer fills it).
      // While a finger is down s follows it 1:1; on release a spring seeded
      // with the finger's speed finishes the move, and that spring can be
      // caught again at any moment. Without JS both halves are plain links.
      const split = document.querySelector(".hub__split")
      const still = matchMedia("(prefers-reduced-motion: reduce)")
      const halves = { actor: split.querySelector(".hub__half--actor"), eng: split.querySelector(".hub__half--eng") }
      const parts = (h) => ({ fig: h.querySelector(".hub__figure"), label: h.querySelector(".hub__label") })
      const A = parts(halves.actor)
      const E = parts(halves.eng)
      const knob = split.querySelector(".hub__knob")
      const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
      let s = 50
      let vel = 0 // the running spring's speed, for a spring that takes over
      let onSeam = null // the figures react when the seam crowds them (below)
      // Everything is written straight onto the elements that move (no CSS
      // variable on the parent, no layout): clip-path for the halves,
      // transform for the figures and the knob, opacity for the labels.
      const render = (n) => {
        s = n
        const W = split.clientWidth
        const shift = ((n - 50) / 100) * (W / 2)
        const toActor = clamp((n - 50) / 50)
        const toEng = clamp((50 - n) / 50)
        halves.actor.style.clipPath = "inset(0 " + (100 - n) + "% 0 0)"
        halves.eng.style.clipPath = "inset(0 0 0 " + n + "%)"
        ;[[A, toActor], [E, toEng]].forEach(([h, grow]) => {
          h.fig.style.transform = "translateX(calc(-50% + var(--dx, 0%) + " + shift.toFixed(1) + "px)) scale(" + (1 + grow * 0.08).toFixed(3) + ")"
        })
        // The side that is losing fades its words, so the winner reads first.
        A.label.style.opacity = (1 - clamp(toEng / 0.6)).toFixed(3)
        E.label.style.opacity = (1 - clamp(toActor / 0.6)).toFixed(3)
        knob.style.transform = "translate(calc(-50% + " + ((n - 50) / 100) * W + "px), -50%)"
        knob.style.opacity = (1 - clamp((Math.abs(n - 50) - 25) / 15)).toFixed(3)
        if (onSeam) onSeam(n)
      }

      // A damped spring (Apple's damping ratio + response). It always starts
      // from where s is now, with the speed it is moving at now.
      let spring = null
      const springTo = (target, { v = 0, damping = 1, response = 0.35, done } = {}) => {
        const k = (2 * Math.PI / response) ** 2
        const c = (4 * Math.PI * damping) / response
        let last = performance.now()
        const id = {}
        spring = id
        const step = (now) => {
          if (spring !== id) return
          let dt = Math.min(0.064, (now - last) / 1000)
          last = now
          for (; dt > 0; dt -= 0.004) {
            const h = Math.min(0.004, dt)
            v += (-k * (s - target) - c * v) * h
            s += v * h
          }
          vel = v
          if (Math.abs(s - target) < 0.05 && Math.abs(v) < 0.5) {
            render(target)
            spring = null
            return done && done()
          }
          render(s)
          if (done && Math.abs(s - target) < 1.5) {
            spring = null
            return done()
          }
          requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
      const stop = () => (spring = null)

      let leaving = false
      const go = (side, v = 0) => {
        if (leaving) return
        leaving = true
        touched = true
        const link = halves[side]
        if (window.gtag) gtag("event", "hub_choose", { side })
        if (still.matches) return (location.href = link.href)
        // The chosen half fills the split, leaving at the finger's speed.
        springTo(side === "actor" ? 100 : 0, { v, damping: 1, response: 0.4, done: () => (location.href = link.href) })
      }
      const rest = (v = 0, bounce) => {
        if (still.matches) return render(50)
        // A small bounce only when a drag threw it back; none otherwise.
        springTo(50, bounce ? { v, damping: 0.8, response: 0.3 } : { v, damping: 1, response: 0.3 })
      }

      // Rubber band: past 10% from either edge the seam follows less and less.
      const band = (n) => {
        const lo = 10
        const hi = 90
        const rb = (o) => (o * 10 * 0.55) / (10 + 0.55 * o)
        return n > hi ? hi + rb(n - hi) : n < lo ? lo - rb(lo - n) : n
      }

      let start = null
      let dragged = false
      let lastMove = { x: 0, t: 0, v: 0 }
      split.addEventListener("pointerdown", (e) => {
        touched = true
        if (leaving || (e.pointerType === "mouse" && e.button !== 0)) return
        stop() // catch it mid-flight: from here on, s is the finger's
        start = { x: e.clientX, y: e.clientY, id: e.pointerId, s }
        dragged = false
        lastMove = { x: e.clientX, t: performance.now(), v: 0 }
      })
      split.addEventListener("pointermove", (e) => {
        if (!start || e.pointerId !== start.id) return
        if (!dragged) {
          const dx = e.clientX - start.x
          if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return
          dragged = true
          start.x = e.clientX // track from here, so the seam doesn't jump 10px
          try {
            split.setPointerCapture(e.pointerId)
          } catch {}
        }
        const now = performance.now()
        if (e.clientX !== lastMove.x) lastMove = { x: e.clientX, t: now, v: ((e.clientX - lastMove.x) / Math.max(now - lastMove.t, 8)) * 1000 }
        render(band(start.s + ((e.clientX - start.x) / split.clientWidth) * 100))
      })
      const release = (e) => {
        if (!start || e.pointerId !== start.id) return
        start = null
        if (!dragged) return
        // The browser took over (usually to scroll): back to rest, no verdict.
        if (e.type === "pointercancel") return rest()
        // Speed of the last move, or zero if the finger rested before lifting.
        const px = performance.now() - lastMove.t > 50 ? 0 : lastMove.v
        const v = (px / split.clientWidth) * 100
        const off = s - 50
        const flickedBack = Math.abs(px) > 200 && Math.sign(px) !== Math.sign(off)
        const flicked = Math.abs(px) > 500 && Math.sign(px) === Math.sign(off)
        if (!flickedBack && (off >= 12 || (flicked && off > 0))) go("actor", v)
        else if (!flickedBack && (off <= -12 || (flicked && off < 0))) go("eng", v)
        else rest(v, true)
      }
      split.addEventListener("pointerup", release)
      split.addEventListener("pointercancel", release)
      Object.entries(halves).forEach(([side, link]) => {
        link.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
          e.preventDefault()
          if (!dragged) go(side)
          dragged = false
        })
        // Keep the browser's own link drag from stealing the swipe.
        link.addEventListener("dragstart", (e) => e.preventDefault())
        // Mouse and trackpad: the half under the pointer leans in a little.
        link.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "mouse" && !start && !leaving && !still.matches) springTo(side === "actor" ? 55 : 45, { response: 0.4 })
        })
      })
      split.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse" && !start && !leaving) rest()
      })
      addEventListener("resize", () => render(s))
      // The labels and the figures start below the name and the links, which
      // sit over the split; CSS has a fallback for this height without JS.
      const head = document.querySelector(".hub__top")
      new ResizeObserver(() => split.style.setProperty("--hub-head", head.offsetTop + head.offsetHeight + "px")).observe(head)
      render(50)

      // Animated figures: the MP4 carries colour on top and alpha below; WebGL
      // puts them back together on a transparent canvas. Until the first frame
      // is drawn (or without WebGL, or with reduced motion) the still shows.
      // Each canvas plays its loop and, now and then, a one-off variant that
      // starts and ends on the loop's first frame (see the prank below).
      const clips = {}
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
        gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D t;uniform float b;varying vec2 uv;vec4 px(float x){return vec4(texture2D(t,vec2(x,min(uv.y*.5,.499))).rgb,texture2D(t,vec2(x,max(.5+uv.y*.5,.501))).r);}void main(){vec4 s=vec4(0.);for(int i=-4;i<=4;i++)s+=px(uv.x+float(i)*b);gl_FragColor=s/9.;}"))
        gl.linkProgram(prog)
        gl.useProgram(prog)
        const blurAt = gl.getUniformLocation(prog, "b")
        let smear = 0
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(prog, "p")
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        ;[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE))
        ;[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR))
        const make = () => {
          const video = document.createElement("video")
          video.muted = true
          video.playsInline = true
          video.setAttribute("playsinline", "")
          video.setAttribute("aria-hidden", "true")
          video.className = "hub__clip-src"
          canvas.after(video)
          return video
        }
        const main = make()
        main.loop = true
        // The still (the loop's first frame) loads first, so there is always
        // a figure on screen; the video starts downloading once it is in.
        const img = canvas.parentElement.querySelector("img")
        const load = () => (main.src = canvas.dataset.clip)
        if (img.complete) load()
        else {
          img.addEventListener("load", load, { once: true })
          img.addEventListener("error", load, { once: true })
        }
        let cur = main // the video being drawn
        let last = 0
        let onWrap = null
        let held = false // the loop waits on its first frame for a variant
        let frozen = false // a pose is showing instead
        const draw = () => {
          // The loop wrapped: hold it on its first frame for whoever waits.
          if (cur === main && onWrap && main.currentTime < last - 0.5) {
            main.pause()
            main.currentTime = 0
            held = true
            const f = onWrap
            onWrap = null
            f()
          }
          last = main.currentTime
          if (cur.readyState >= 2) {
            if (canvas.width !== cur.videoWidth) {
              canvas.width = cur.videoWidth
              canvas.height = cur.videoHeight / 2
              gl.viewport(0, 0, canvas.width, canvas.height)
            }
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cur)
            gl.uniform1f(blurAt, smear * 0.012) // 9 taps, up to ±5% of the width
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            canvas.parentElement.classList.add("is-live")
          }
          requestAnimationFrame(draw)
        }
        main.addEventListener("playing", draw, { once: true })
        // Play only while the split is on screen.
        new IntersectionObserver(([e]) => {
          if (cur !== main || held || frozen) return
          e.isIntersecting ? main.play().catch(() => {}) : main.pause()
        }).observe(split)
        const sources = JSON.parse(canvas.dataset.variants || "{}")
        const variants = {}
        clips[canvas.dataset.side] = {
          live: () => main.readyState >= 2,
          // Smears the figure sideways, 0 (sharp) to 1, as it fades out.
          smear: (v) => (smear = v),
          // Stops while a pose shows. After it the loop starts over from its
          // first frame; a variant that was playing goes on.
          freeze: (on) => {
            frozen = on
            if (on) return cur.pause()
            if (cur === main) main.currentTime = 0
            if (!(cur === main && held)) cur.play().catch(() => {})
          },
          // Fetch a variant ahead of time, so it starts at once.
          preload: (name) => {
            if (variants[name]) return
            const video = make()
            variants[name] = video
            video.preload = "auto"
            video.src = sources[name]
            // Safari on iPhone fetches only the metadata until a video plays
            // (preload is a hint it ignores), so the variant was never ready
            // there. Start it muted and stop it at once: then it buffers.
            video
              .play()
              .then(() => {
                video.pause()
                video.currentTime = 0
              })
              .catch(() => {})
          },
          ready: (name) => variants[name] && variants[name].readyState >= 2,
          // Resolves once the loop is back on its first frame, held there.
          wrap: () => new Promise((done) => (onWrap = done)),
          // Plays the variant; resolves when it starts. The loop takes over
          // from its first frame when the variant ends.
          variant: (name) =>
            new Promise((started) => {
              const variant = variants[name]
              variant.currentTime = 0
              variant.addEventListener("playing", () => ((cur = variant), started()), { once: true })
              const back = () => {
                cur = main
                held = false
                main.play().catch(() => {})
              }
              variant.addEventListener("ended", back, { once: true })
              variant.play().catch(() => (back(), started()))
            }),
        }
      }
      if (!still.matches) split.querySelectorAll("canvas[data-clip]").forEach(playClip)

      // The wall: drag the seam until a side is under 35% and its figure
      // braces against it, a still. The swap takes 140 ms: the animation
      // fades out smearing sideways (in its shader), a smeared copy of the
      // still flashes and the sharp still fades in; the way back runs it
      // backwards, and either can be caught halfway. (CSS and SVG filters
      // don't blur on iPhone, so the smears are drawn, not filtered.) With
      // reduced motion it cuts. The animation stops meanwhile and starts
      // over when the figure lets go. The stills load on the first touch, hover or focus.
      const figs = { actor: A.fig, eng: E.fig }
      const crowded = { actor: false, eng: false }
      const progress = { actor: 0, eng: 0 }
      const running = {}
      const SWAP = 140 // ms
      const loadPoses = () => split.querySelectorAll(".hub__pose:not([src])").forEach((i) => (i.src = i.dataset.src))
      ;["pointerdown", "pointerenter", "focusin"].forEach((ev) => split.addEventListener(ev, loadPoses, { once: true }))
      const show = (side, p) => {
        progress[side] = p
        const fig = figs[side]
        const [blurred, sharp] = fig.querySelectorAll(".hub__pose")
        const live = fig.classList.contains("is-live")
        const base = live ? fig.querySelector("canvas") : fig.querySelector(".hub__still")
        if (p > 0) fig.dataset.pose = "hold"
        else delete fig.dataset.pose
        fig.classList.toggle("is-braced", p === 1)
        base.style.opacity = p > 0 ? 1 - p : ""
        if (live && clips[side]) clips[side].smear(p)
        blurred.style.opacity = (p < 0.5 ? p * 2 : (1 - p) * 2).toFixed(3)
        sharp.style.opacity = clamp((p - 0.5) * 2).toFixed(3)
      }
      const swap = (side, to) => {
        cancelAnimationFrame(running[side])
        if (still.matches) return show(side, to)
        const from = progress[side]
        const t0 = performance.now()
        const dur = Math.abs(to - from) * SWAP
        const step = (now) => {
          const k = dur ? clamp((now - t0) / dur) : 1
          show(side, from + (to - from) * k)
          if (k < 1) running[side] = requestAnimationFrame(step)
        }
        running[side] = requestAnimationFrame(step)
      }
      const brace = (side, on) => {
        if (crowded[side] === on) return
        const fig = figs[side]
        if (on && ![...fig.querySelectorAll(".hub__pose")].every((i) => i.complete && i.naturalWidth)) return // not loaded yet: next move
        crowded[side] = on
        if (clips[side]) clips[side].freeze(on)
        if (on) lean(side, s)
        else fig.style.removeProperty("--lean")
        swap(side, on ? 1 : 0)
      }
      // Braced, the figure leans on the seam itself: its hands (the actor's
      // right edge, the engineer's left) move to where the seam is now.
      const lean = (side, n) => {
        const wrap = figs[side].querySelector(".hub__brace")
        const was = parseFloat(wrap.style.translate) || 0
        const r = wrap.querySelector(".hub__pose:not(.hub__pose--smear)").getBoundingClientRect()
        const seam = split.getBoundingClientRect().left + (n / 100) * split.clientWidth
        const x = (was + seam - (side === "actor" ? r.right : r.left)).toFixed(1) + "px"
        wrap.style.translate = x
        figs[side].style.setProperty("--lean", x) // the shadow follows
      }
      onSeam = (n) => {
        brace("actor", n < 35)
        brace("eng", n > 65)
        if (crowded.actor) lean("actor", n)
        if (crowded.eng) lean("eng", n)
      }

      // Every few seconds the seam gets a little push to one side and springs
      // back, to say "this slides". It alternates sides and stops for good once
      // the visitor touches, points at or focuses the split. Not with reduced
      // motion, off screen or in a background tab.
      let touched = false
      let onScreen = false
      new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.5 }).observe(split)
      split.addEventListener("pointerenter", () => (touched = true))
      split.addEventListener("focusin", () => (touched = true))
      let side = 1
      const nudge = () => {
        // Not during a prank either: one thing moving at a time.
        if (touched || leaving || spring || pranking || still.matches || !onScreen || document.hidden) return
        // A slow lean out and a slow return, no kick and no bounce: the seam
        // eases away from rest and drifts back, carrying its speed through.
        springTo(50 + 5.5 * side, { damping: 1, response: 0.8, done: () => springTo(50, { v: vel, damping: 1, response: 0.9 }) })
        side = -side
      }
      setTimeout(() => {
        nudge()
        setInterval(nudge, 5000)
      }, 2200)

      // Now and then the engineer plays a prank: he types something with a
      // grin and hits Enter, and zeros and ones rain on the actor, who
      // covers his head. Both loops first wait on their first frame, so the
      // variants start and hand back without a jump. The digits are drawn
      // here, on a canvas inside the actor's half. Not with reduced motion
      // (no clips then), off screen, in a background tab or mid-drag.
      const rain = () => {
        const host = halves.actor
        const c = document.createElement("canvas")
        c.className = "hub__rain"
        c.setAttribute("aria-hidden", "true")
        host.appendChild(c)
        const R = host.getBoundingClientRect()
        const F = A.fig.getBoundingClientRect()
        const dpr = Math.min(2, devicePixelRatio || 1)
        c.width = R.width * dpr
        c.height = R.height * dpr
        const ctx = c.getContext("2d")
        ctx.scale(dpr, dpr)
        const size = Math.max(15, F.height * 0.07)
        ctx.font = "700 " + size + "px ui-monospace, SFMono-Regular, Menlo, monospace"
        ctx.textAlign = "center"
        ctx.fillStyle = "#5eead4"
        ctx.shadowColor = "rgb(94 234 212 / 0.8)"
        ctx.shadowBlur = size * 0.4
        // The head, where the digits land (the actor ducks, so a little lower too).
        const hx = F.left - R.left + F.width * 0.4
        const hw = F.width * 0.17
        const top = F.top - R.top + F.height * 0.03
        const ps = []
        const t0 = performance.now()
        let last = t0
        const frame = (now) => {
          const dt = Math.min(0.05, (now - last) / 1000)
          const t = (now - t0) / 1000
          last = now
          if (t < 2.6) {
            for (let k = Math.round(dt * 40 * (0.5 + Math.random())); k > 0; k--) {
              ps.push({ x: hx + (Math.random() * 2 - 1) * hw, y: -size * (1 + Math.random() * 3), vx: 0, vy: 200 + Math.random() * 250, d: Math.random() < 0.5 ? "0" : "1", hy: top + F.height * Math.random() * 0.1, hit: false, life: 1 })
            }
          }
          ctx.clearRect(0, 0, R.width, R.height)
          for (const p of ps) {
            p.vy += 1500 * dt
            p.x += p.vx * dt
            p.y += p.vy * dt
            if (!p.hit && p.y >= p.hy) {
              p.hit = true
              p.y = p.hy
              p.vy = -p.vy * (0.25 + Math.random() * 0.2)
              p.vx = (p.x < hx ? -1 : 1) * (60 + Math.random() * 200)
            }
            if (p.hit) p.life -= dt * 1.6
            if (p.life > 0) {
              ctx.globalAlpha = p.life
              ctx.fillText(p.d, p.x, p.y)
            }
          }
          if (t < 2.6 || ps.some((p) => p.life > 0)) requestAnimationFrame(frame)
          else c.remove()
        }
        requestAnimationFrame(frame)
      }
      // The actor's comeback: he snaps his fingers, the lights go out on the
      // engineer's side and a spotlight catches him; he waves, embarrassed,
      // bows, and the lights come back. Drawn over the engineer's half.
      const spotlight = (dur) => {
        const host = halves.eng
        const R = host.getBoundingClientRect()
        const F = E.fig.getBoundingClientRect()
        const x = F.left - R.left + F.width * 0.5
        const y = F.top - R.top + F.height * 0.55
        const el = document.createElement("span")
        el.className = "hub__spot"
        el.setAttribute("aria-hidden", "true")
        el.style.setProperty("--x", x + "px")
        el.style.setProperty("--y", y + "px")
        el.style.setProperty("--rx", F.width * 0.62 + "px")
        el.style.setProperty("--ry", F.height * 0.62 + "px")
        // The beam's half-angle: as wide as the pool of light at his feet.
        const feet = F.bottom - R.top
        el.style.setProperty("--feet", feet + "px")
        el.style.setProperty("--a", (Math.atan((F.width * 0.62) / (feet + 40)) * 180) / Math.PI + "deg")
        host.appendChild(el)
        requestAnimationFrame(() => el.classList.add("is-on"))
        setTimeout(() => {
          el.classList.remove("is-on")
          setTimeout(() => el.remove(), 600)
        }, dur)
      }
      // Each prank: who goes first, when the other starts and when the
      // effect fires (seconds after the first one starts), and the effect.
      const PRANKS = [
        // The engineer hits Enter 4.4 s in; the actor looks up as the digits come.
        { name: "prank", first: "eng", then: 3.2, at: 4.4, fx: rain },
        // The actor snaps 2.5 s in; the engineer jumps as the lights go out
        // and the spotlight stays until his bow is over.
        { name: "spot", first: "actor", then: 1.2, at: 2.5, fx: () => spotlight(6600) },
      ]
      let pranking = false
      let turn = 0
      const prank = async () => {
        const a = clips.actor
        const e = clips.eng
        if (!a || !e || !a.live() || !e.live()) return false
        // Only the next prank's videos are fetched, when it is due.
        const p = PRANKS[turn % PRANKS.length]
        a.preload(p.name)
        e.preload(p.name)
        if (pranking || crowded.actor || crowded.eng || !a.ready(p.name) || !e.ready(p.name) || leaving || start || !onScreen || document.hidden) return false
        pranking = true
        turn++
        const [one, two] = p.first === "eng" ? [e, a] : [a, e]
        await Promise.all([a.wrap(), e.wrap()])
        await one.variant(p.name)
        setTimeout(() => two.variant(p.name), p.then * 1000)
        setTimeout(p.fx, p.at * 1000)
        // Both variants last 10 s; the second starts p.then later.
        setTimeout(() => (pranking = false), (10 + p.then) * 1000)
        return true
      }
      const tryPrank = async () => setTimeout(tryPrank, (await prank()) ? 40000 : 4000)
      setTimeout(tryPrank, 12000)

      // Coming back with the Back button shows the split again, not a full half.
      addEventListener("pageshow", (e) => {
        if (!e.persisted) return
        leaving = false
        stop()
        render(50)
      })
    </script>
  </body>
</html>
`

mkdirSync(new URL("../ig/", import.meta.url), { recursive: true })
writeFileSync(new URL("../ig/index.html", import.meta.url), page(t.es))
writeFileSync(new URL("../ig/en.html", import.meta.url), page(t.en))
console.log("Wrote ig/index.html and ig/en.html")
