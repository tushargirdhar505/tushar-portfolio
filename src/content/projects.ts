export type Project = {
  slug: string;
  title: string;
  /** Short category shown on the card */
  category: string;
  year: string;
  /** One punchy line that sells the idea */
  hook: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** The UI shows a button only when a link is set. */
  links?: { live?: string; github?: string };
  /** Illustrated artwork used for the card and as a fallback image */
  cover: "detector" | "messaging" | "tracker" | "overnight" | "clientbean";
  /** Real screenshots (in /public), shown as a gallery in the detail view */
  shots?: Shot[];
  /** Width / height of the screenshots (default 16 / 10) */
  shotAspect?: string;
  /** Card accent colours (artwork, fixed in both themes) */
  tone: { bg: string; fg: string };
};

export type Shot = {
  src: string;
  alt: string;
  /** Short line under the image explaining what you're looking at */
  caption: string;
  /** Text in the browser frame's address bar (defaults to the live URL) */
  bar?: string;
};

export const projects: Project[] = [
  {
    slug: "overnight",
    title: "Overnight",
    category: "macOS · AI Agents",
    year: "2026",
    hook: "Lid closed. Agents still working.",
    summary:
      "A macOS menu bar app that keeps AI coding agents like Claude Code and Codex working on a MacBook with the lid shut, and sends their permission questions to your phone.",
    highlights: [
      "Keeps the Mac awake only while an agent is actually working, using Claude Code and Codex hooks; normal sleep returns the moment the work stops.",
      "Away from the Mac, approvals arrive on Telegram with Allow / Deny buttons. No answer or any failure falls back to the normal dialog: it never approves anything by itself.",
      "Safe by design: a root helper holds keep-awake on a 90-second lease, and the Mac always sleeps on low battery, heat or a long network drop.",
      "Watchdogs for stuck or looping agents and a “While you were away” summary. No servers or accounts; secrets are hidden before anything leaves the Mac.",
    ],
    stack: ["Swift", "macOS", "launchd", "Telegram Bot API", "Agent hooks"],
    links: {
      live: "https://overnight.tushargirdhar.tech",
      github: "https://github.com/tushargirdhar505/overnight",
    },
    cover: "overnight",
    shots: [
      {
        src: "/work/overnight-1.jpg",
        alt: "Overnight website hero: Lid closed. Agents still working.",
        caption: "The landing page: download for Mac, free and open source.",
      },
      {
        src: "/work/overnight-2.jpg",
        alt: "Four steps: give it a long task, close the lid, answer from your phone, done then asleep",
        caption: "How it works: start a long task, shut the lid, answer from your phone.",
      },
      {
        src: "/work/overnight-3.jpg",
        alt: "Interactive simulator with switches for agent working, lid closed, power, temperature and offline time",
        caption: "A live simulator that runs the app's real safety rules in the browser.",
      },
      {
        src: "/work/overnight-4.jpg",
        alt: "Telegram message asking to allow a command, with Allow and Deny buttons",
        caption: "Approvals on Telegram: see the exact command, then Allow or Deny.",
      },
    ],
    tone: { bg: "#e6e3dd", fg: "#161616" },
  },
  {
    slug: "clientbean",
    title: "ClientBean",
    category: "AI Agents · Open Source",
    year: "2026",
    hook: "Plant one line. Grow clients.",
    summary:
      "An open-source CLI and dashboard that finds clients for anything you sell. Type who you want; AI agents find the businesses, read their websites, look up the owner and draft the first email.",
    highlights: [
      "Four agents (strategist, scout, listener, analyst) plan the search, find businesses, read their sites and score every lead.",
      "Leads from OpenStreetMap, web search, Google Places, businesses running Facebook and Instagram ads, and people asking for help right now on Freelancer, Bluesky and Hacker News.",
      "Runs on Gemini, Groq, OpenAI, Claude and more, or free and fully local with Ollama. Data stays on your computer and nothing is sent until you press send.",
      "Follow-ups, reply tracking, website audits and a morning digest on Telegram, Discord, Slack or email. Install with one line: npx clientbean.",
    ],
    stack: ["Python", "Node.js", "LLM Agents", "Ollama", "CLI"],
    links: {
      live: "https://clientbean.github.io",
      github: "https://github.com/ClientBean/clientbean",
    },
    cover: "clientbean",
    shots: [
      {
        src: "/work/clientbean-1.jpg",
        alt: "ClientBean website hero: Plant one line. Grow clients. with a terminal finding bakeries in Lisbon",
        caption: "One command in the terminal, and the agents go hunting.",
      },
      {
        src: "/work/clientbean-2.jpg",
        alt: "ClientBean dashboard showing a lead with owner, contact details, why it fits and how to open",
        caption: "Every lead comes with the owner, contact details and a reason to write.",
        bar: "localhost · ClientBean dashboard",
      },
      {
        src: "/work/clientbean-3.jpg",
        alt: "ClientBean dashboard home with a search box, lead stats and agents at work",
        caption: "The dashboard: ask for anyone, watch the agents work live.",
        bar: "localhost · ClientBean dashboard",
      },
      {
        src: "/work/clientbean-4.jpg",
        alt: "Try it right here demo with scored example businesses",
        caption: "Try it on the website: example hunts with scored matches.",
      },
    ],
    tone: { bg: "#10231c", fg: "#f2b21b" },
  },
  {
    slug: "fake-account-detection",
    title: "Fake Account Detection",
    category: "Deep Learning · Research",
    year: "2026",
    hook: "Spot bots by how they behave.",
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
    hook: "Turn guest messages into ready-to-send replies.",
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
    hook: "Track price drops and stock changes every two hours.",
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
    shots: [
      {
        src: "/work/ine-tracker.jpg",
        alt: "INE Price & Stock Tracker dashboard with product search and tracked products panel",
        caption: "The live dashboard: search products and track price and stock.",
      },
    ],
    shotAspect: "1440 / 560",
    tone: { bg: "#16261d", fg: "#c8f169" },
  },
];
