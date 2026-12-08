/**
 * Site-wide facts used for SEO. The live domain is the default;
 * NEXT_PUBLIC_SITE_URL can override it (e.g. for a preview deploy).
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.tushargirdhar.tech").replace(/\/$/, ""),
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
