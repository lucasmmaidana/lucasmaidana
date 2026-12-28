/**
 * Pure render helpers shared by the browser (index.js)
 * and the prerender script (scripts/prerender.mjs).
 */
export const escape = (str = "") => String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

export const placeholder = (name) => {
  const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 250'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue} 60% 30%)'/><stop offset='1' stop-color='hsl(${(hue + 60) % 360} 70% 18%)'/></linearGradient></defs><rect width='400' height='250' fill='url(#g)'/><text x='50%' y='54%' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='${Math.min(44, Math.floor(620 / name.length))}' fill='rgba(255,255,255,.85)'>${escape(name)}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function projectCard(project) {
  const href = project.demo || project.repo
  const img = project.img || placeholder(project.name)
  return `
    <article class="project${project.featured ? " project--featured" : ""}" data-stack="${escape(project.stack.join("|"))}">
      <a class="project__img" href="${escape(href)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
        <img loading="lazy" decoding="async" src="${escape(img)}" alt="" width="800" height="500" data-name="${escape(project.name)}" />
      </a>
      <div class="project__body">
        <h3><a href="${escape(href)}" target="_blank" rel="noopener">${escape(project.name)}</a></h3>
        <p class="project__description">${escape(project.description).replace(/\n/g, "<br>")}</p>
        <ul class="tags" aria-label="Stack">${project.stack.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>
        <div class="project__links">
          ${project.demo ? `<a href="${escape(project.demo)}" target="_blank" rel="noopener">Visit site<span class="sr-only">: ${escape(project.name)}</span></a>` : ""}
          ${project.repo ? `<a href="${escape(project.repo)}" target="_blank" rel="noopener">Source code<span class="sr-only">: ${escape(project.name)}</span></a>` : ""}
        </div>
      </div>
    </article>`
}

export function jobItem(job) {
  return `
    <li class="job reveal">
      <div class="job__meta">
        <span class="job__period">${escape(job.period)}</span>
        ${job.via ? `<span class="job__via">${escape(job.via)}</span>` : ""}
      </div>
      <div class="job__body">
        <h3>${escape(job.role)} <span class="job__at"><span class="job__sep" aria-hidden="true">·</span> ${escape(job.company)}</span></h3>
        <p>${escape(job.summary)}</p>
        <ul class="tags tags--subtle" aria-label="Stack">${job.tags.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>
      </div>
    </li>`
}

export function filterTags(projects) {
  const counts = {}
  projects.forEach((p) => p.stack.forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
  return Object.entries(counts)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t)
}
