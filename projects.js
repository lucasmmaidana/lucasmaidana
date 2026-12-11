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
      "Every theatre show in Corrientes, Argentina, in one place. I designed, built and run it: scrapers for each venue, submissions from companies, a venues map, saved shows, push notifications and a weekly Telegram digest.",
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
      "Tech blog for the Litebox challenge on Next.js 15: paginated feed, topic filters, MDX articles and post uploads through Server Actions, tested with Jest.",
  },

  {
    name: "Nextbnb",
    img: "/img/projects/nextbnb.webp",
    repo: "https://github.com/lucasmmaidana/nextbnb",
    demo: "https://nextbnb-pi.vercel.app/",
    stack: ["Next.js", "MongoDB", "Sass"],
    description: "Statically generated property listings from a MongoDB Atlas sample database.",
  },

  {
    name: "Guess the song",
    img: "/img/projects/guess-the-song.webp",
    repo: "https://github.com/lucasmmaidana/taylor-guess-the-song",
    demo: "https://guessthesongtaylorswift.netlify.app/",
    stack: ["React", "SCSS", "Figma"],
    description: "Taylor Swift quiz game in React, designed and prototyped in Figma first.",
  },
  {
    name: "Supermarket list",
    img: "/img/projects/supermarket-list.webp",
    repo: "https://github.com/lucasmmaidana/tradehelm-challenge",
    demo: "https://tradehelm-challenge-zeta.vercel.app/",
    stack: ["React", "TypeScript", "CSS modules"],
    description: "Shopping list that persists in localStorage.",
  },
  {
    name: "PicStore",
    img: "/img/projects/picstore.webp",
    repo: "https://github.com/lucasmmaidana/picstore-react-app",
    demo: "https://picstore.netlify.app/",
    stack: ["React", "CSS"],
    description: "Photo store built during Scrimba’s Advanced React course: context, custom hooks and routing.",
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
    description: "Dashboard UI for a kids’ tasks app.",
  },
  {
    name: "New client form",
    img: "/img/projects/new-client-form.webp",
    repo: "https://codepen.io/LucasMaidana/pen/PazqaV",
    demo: "https://codepen.io/LucasMaidana/pen/PazqaV",
    stack: ["HTML", "CSS", "JavaScript"],
    description: "Sign-up form for a gym management system, with native validation and microinteractions.",
  },

  {
    name: "Fantasmas",
    img: "/img/projects/fantasmas.webp",
    repo: null,
    demo: "https://jumpers-game.blogspot.com/",
    stack: ["HTML", "CSS", "jQuery"],
    description: "A small jQuery game driven by CSS animations.",
  },
]

export default projects
