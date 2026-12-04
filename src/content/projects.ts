export type Project = {
  slug: string;
  title: string;
  /** Short category shown on the card */
  category: string;
  year: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** The UI shows a button only when a link is set. */
  links?: { live?: string; github?: string };
  /** Illustrated artwork used for the card and as a fallback image */
  cover: "detector" | "messaging" | "tracker";
  /** Real screenshot (in /public) shown in the detail view when available */
  image?: { src: string; alt: string };
  /** Card accent colours (artwork, fixed in both themes) */
  tone: { bg: string; fg: string };
};

export const projects: Project[] = [
  {
    slug: "fake-account-detection",
    title: "Fake Account Detection",
    category: "Deep Learning · Research",
    year: "2026",
    summary:
      "SocialGuard — a CNN-LSTM hybrid model that spots fake and bot accounts on social media by reading both who an account claims to be and how it actually behaves.",
    highlights: [
      "CNN branch learns from static profile signals: account age, follower ratios, verification and profile completeness.",
      "LSTM branch models 30 days of posting and engagement behaviour to catch bot-like rhythms.",
      "Trained and evaluated on the TwiBot-20 benchmark (229,580 Twitter accounts) against SVM, Random Forest, CNN-only and LSTM-only baselines.",
      "Written up as an IEEE-format research paper with ablation studies.",
    ],
    stack: ["Python", "Deep Learning", "CNN", "LSTM", "TwiBot-20"],
    cover: "detector",
    tone: { bg: "#1b1d3a", fg: "#c9ccff" },
  },
  {
    slug: "nistula-guest-messaging",
    title: "Nistula Guest Messaging",
    category: "AI · Backend",
    year: "2026",
    summary:
      "An AI-powered guest messaging backend for hospitality: it receives guest messages, understands what they want and drafts the reply automatically.",
    highlights: [
      "Webhook endpoint that normalises inbound guest messages into one unified schema.",
      "Claude-generated replies with query classification and confidence scoring.",
      "Automated action routing, backed by a PostgreSQL schema design.",
    ],
    stack: ["Python", "FastAPI", "Claude API", "PostgreSQL", "Pydantic"],
    links: {
      github: "https://github.com/tushargirdhar505/Nistula-Guest-Messaging-System",
    },
    cover: "messaging",
    tone: { bg: "#ece3d3", fg: "#3a2f25" },
  },
  {
    slug: "ine-price-tracker",
    title: "INE Price Tracker",
    category: "Full-stack · Automation",
    year: "2026",
    summary:
      "A full-stack app that checks a deliberately hard-to-scrape store every 2 hours, unattended, and turns every price and stock check into a searchable history.",
    highlights: [
      "Playwright scraper that gets past the store's anti-bot gates: mouse-movement checks, hover thresholds and random cookie pop-ups.",
      "3-attempt retry loop with backoff; every attempt — including failures — logged honestly in PostgreSQL.",
      "React dashboard with search, price-trend chart, scrape audit log and CSV export.",
      "Vercel frontend, Dockerised Express backend on Render, triggered by an external cron every 2 hours.",
    ],
    stack: ["React", "Node.js", "Express", "Playwright", "Supabase"],
    links: {
      live: "https://ine-price-tracker-2sau.vercel.app/",
      github: "https://github.com/tushargirdhar505/ine-price-tracker",
    },
    cover: "tracker",
    image: {
      src: "/work/ine-tracker.jpg",
      alt: "INE Price & Stock Tracker dashboard with product search and tracked products panel",
    },
    tone: { bg: "#16261d", fg: "#c8f169" },
  },
];
