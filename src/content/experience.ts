export type Entry = {
  period: string;
  kind: "Internship" | "Education" | "Community";
  role: string;
  org: string;
  place?: string;
  points: string[];
  tags?: string[];
};

/** Newest first. From the resume, certificates and project docs. */
export const experience: Entry[] = [
  {
    period: "2026",
    kind: "Internship",
    role: "AI & Backend Intern",
    org: "Nistula",
    place: "Internship project",
    points: [
      "Designed and built the Nistula Guest Messaging System to automate hotel guest communication and service requests.",
      "Webhook-based real-time messaging and REST APIs in FastAPI, with Generative AI drafting replies, classifying queries and scoring confidence.",
      "Wrote it up as an internship dissertation under mentor guidance.",
    ],
    tags: ["Python", "FastAPI", "Webhooks", "Generative AI"],
  },
  {
    period: "Jul 2025 — Aug 2025",
    kind: "Internship",
    role: "Web Developer Intern (AI-Assisted Development)",
    org: "Aim2Excel",
    place: "Remote",
    points: [
      "Built and deployed websites using AI-powered development tools.",
      "Debugged and customised generated code to meet project requirements.",
      "Worked with team leads to iterate on deliverables while keeping code quality high.",
    ],
    tags: ["Web", "PHP", "AI tooling"],
  },
  {
    period: "2023 — 2027",
    kind: "Education",
    role: "B.Tech, Computer Science (AI & ML)",
    org: "Bharati Vidyapeeth College of Engineering",
    place: "GGSIPU, New Delhi",
    points: ["CGPA 8.0 so far."],
  },
  {
    period: "2023 — Now",
    kind: "Community",
    role: "Member, ACM Student Chapter",
    org: "Bharati Vidyapeeth College of Engineering",
    points: ["Tech talks, workshops and hackathons with the college ACM chapter."],
  },
];
