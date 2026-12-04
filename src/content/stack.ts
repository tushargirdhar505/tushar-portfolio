export type StackGroup = {
  id: string;
  title: string;
  blurb: string;
  items: string[];
};

/** From the resume, grouped. */
export const stack: StackGroup[] = [
  {
    id: "programming",
    title: "Programming",
    blurb: "The languages I think and build in.",
    items: ["Python", "Java", "JavaScript", "TypeScript", "SQL"],
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    blurb: "Models that learn from data — from classic ML to deep learning.",
    items: [
      "Machine Learning",
      "Deep Learning",
      "CNN · LSTM",
      "NLP",
      "Feature Engineering",
      "scikit-learn",
      "pandas",
      "NumPy",
      "SciPy",
    ],
  },
  {
    id: "gen-ai",
    title: "Generative AI",
    blurb: "LLM-powered apps, agents and retrieval.",
    items: [
      "LLMs",
      "LLM Agents",
      "RAG",
      "LangChain",
      "Prompt Engineering",
      "Claude API",
    ],
  },
  {
    id: "backend",
    title: "Backend & Web",
    blurb: "APIs, automation and the interfaces on top.",
    items: [
      "FastAPI",
      "Node.js",
      "Express",
      "REST APIs",
      "Webhooks",
      "Playwright",
      "React",
    ],
  },
  {
    id: "data",
    title: "Data",
    blurb: "Storing it, querying it, and turning it into insight.",
    items: [
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Power BI",
      "Excel",
      "EDA",
      "Statistical Analysis",
    ],
  },
  {
    id: "tools",
    title: "Tools",
    blurb: "What's open on my screen every day.",
    items: [
      "Git",
      "GitHub",
      "Postman",
      "VS Code",
      "Supabase",
      "Docker",
      "Vercel",
      "Render",
    ],
  },
];
