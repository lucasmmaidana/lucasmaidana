/**
 * Projects shown in the "Work" section.
 * Order matters: the first ones are shown first.
 *
 * Fields:
 *  name, description (use \n for line breaks), stack (array), img (url or /img/...),
 *  demo / repo (url or null), featured (true → large card)
 */
const projects = [
  {
    name: "Corrientes Teatral",
    featured: true,
    img: "/img/projects/corrientes-teatral.webp",
    demo: "https://corrientesteatral.com.ar/",
    repo: null,
    stack: ["Next.js", "TypeScript", "Prisma", "Tailwind", "AI"],
    description:
      "The theatre listings of Corrientes, Argentina, in one place. Designed, built and run end to end: scrapers that collect shows from every venue, a form for companies to submit their own, search and filters, venues map, saved shows, push notifications and a Telegram channel with the weekend picks.",
  },

  {
    name: "Greenbox",
    featured: true,
    img: "/img/projects/greenbox.webp",

    demo: "https://greenbox-v3.netlify.app/",
    stack: ["GSAP", "JavaScript", "Sass"],
    description: "Marketing landing page for a venture capital company.",
  },

  {
    name: "LiteTech",
    img: "/img/projects/litetech.webp",
    demo: "https://litebox-challenge-front.vercel.app/",
    repo: "https://github.com/lucasmmaidana/litebox-challenge-front",
    stack: ["Next.js", "TypeScript", "Tailwind", "MDX", "Jest"],
    description:
      "Tech blog built for the Litebox challenge with Next.js 15 and the App Router: paginated feed, topic filters, MDX articles, most viewed posts and a post upload dialog powered by Server Actions. Tested with Jest and React Testing Library.",
  },

  {
    name: "Nextbnb",
    img: "/img/projects/nextbnb.webp",
    repo: "https://github.com/lucasmmaidana/nextbnb",
    demo: "https://nextbnb-pi.vercel.app/",
    stack: ["Next.js", "MongoDB", "Sass"],
    description: "Listing of properties from a MongoDB Atlas example database in a static generated site.",
  },

  {
    name: "Guess the song",
    img: "/img/projects/guess-the-song.webp",
    repo: "https://github.com/lucasmmaidana/taylor-guess-the-song",
    demo: "https://guessthesongtaylorswift.netlify.app/",
    stack: ["React", "SCSS", "Figma"],
    description: "Quizz game in ReactJS.\nHooks, Context, public APIs and CSS animations.\nDesign and prototyping in Figma.",
  },
  {
    name: "Supermarket list",
    img: "/img/projects/supermarket-list.webp",
    repo: "https://github.com/lucasmmaidana/tradehelm-challenge",
    demo: "https://tradehelm-challenge-zeta.vercel.app/",
    stack: ["React", "TypeScript", "CSS modules"],
    description: "App that saves a list of items in localStorage.",
  },
  {
    name: "PicStore",
    img: "/img/projects/picstore.webp",
    repo: "https://github.com/lucasmmaidana/picstore-react-app",
    demo: "https://picstore.netlify.app/",
    stack: ["React", "CSS"],
    description: "React app from the 'Advance React' Scrimba.com course.\n Context, Hooks, Router, PropTypes, Custom Hooks.",
  },
  {
    name: "Tienda Split",
    img: null,
    repo: "https://github.com/lucasmmaidana/Tienda-Split",
    demo: "https://tienda-split.vercel.app/",
    stack: ["HTML", "SCSS", "JavaScript"],
    description: "Ecommerce with WhatsApp integration.",
  },
  {
    name: "SIMGRAF-IO",
    img: "/img/projects/simgraf-io.webp",
    repo: "https://github.com/lucasmmaidana/SIMGRAF-IO-Simplex/",
    demo: "https://simplex-calc.netlify.app/",
    stack: ["HTML", "CSS", "JavaScript"],
    description: "Linear programming Simplex method calculator.",
  },
  {
    name: "Tasks Dashboard",
    img: "/img/projects/tasks-dashboard.webp",
    repo: "https://github.com/lucasmmaidana/kids-dahsboard",
    demo: "https://kids-dashboard.netlify.app/",
    stack: ["HTML", "CSS", "JavaScript"],
    description: "Tasks App dashboard UI",
  },
  {
    name: "Skinland E-Commerce",
    img: null,
    repo: null,
    demo: "https://www.notion.so/lucasmaidana/Skinland-E-Commerce-68df06ac32a34ffcba0d6ed0de460d41",
    stack: ["WordPress", "PHP", "CSS"],
    description: "WooCommerce site with custom theme and Mercado Pago integration.",
  },
  {
    name: "New client form",
    img: "/img/projects/new-client-form.webp",
    repo: "https://codepen.io/LucasMaidana/pen/PazqaV",
    demo: "https://codepen.io/LucasMaidana/pen/PazqaV",
    stack: ["HTML", "CSS", "JavaScript"],
    description: "UI for a gym's management system.\nBrowser input validation. Microinteractions",
  },

  {
    name: "Fantasmas",
    img: "/img/projects/fantasmas.webp",
    repo: null,
    demo: "https://jumpers-game.blogspot.com/",
    stack: ["HTML", "CSS", "jQuery"],
    description: "Game with CSS animations.",
  },
]

export default projects
