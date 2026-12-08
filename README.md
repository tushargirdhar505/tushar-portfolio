# Tushar Girdhar — Portfolio

Personal portfolio of Tushar Girdhar, AI & ML engineer.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Motion and Lenis.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Edit content

- Projects: `src/content/projects.ts`
- Tech stack: `src/content/stack.ts`
- Experience: `src/content/experience.ts`
- Site URL, email and social links (SEO): `src/lib/site.ts`

## Deploy

Live at https://www.tushargirdhar.tech (Vercel). The domain is set in
`src/lib/site.ts`; `NEXT_PUBLIC_SITE_URL` overrides it if needed.
