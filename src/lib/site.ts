/**
 * Site-wide facts used for SEO. Set NEXT_PUBLIC_SITE_URL to the real domain
 * once it's deployed (e.g. in Vercel → Project → Environment Variables).
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tushargirdhar.vercel.app").replace(/\/$/, ""),
  name: "Tushar Girdhar",
  title: "Tushar Girdhar — AI & ML Engineer",
  description:
    "Tushar Girdhar is an AI & ML engineer building LLM agents, AI-powered backends and automation. B.Tech Computer Science (AI & ML), New Delhi. Open to freelance work, internships and collaborations.",
  tagline: "I turn ideas into solutions that make a difference.",
  email: "tushargirdhar505@gmail.com",
  github: "https://github.com/tushargirdhar505",
  linkedin: "https://www.linkedin.com/in/tushar-girdhar-b331742a5/",
  locale: "en_IN",
} as const;
