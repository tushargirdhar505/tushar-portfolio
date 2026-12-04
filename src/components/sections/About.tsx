"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";

const FACTS: { term: string; value: string; note?: string }[] = [
  {
    term: "Studying",
    value: "B.Tech, Computer Science (AI & ML)",
    note: "Bharati Vidyapeeth College of Engineering, New Delhi · GGSIPU · 2023–2027",
  },
  { term: "Building", value: "AI-powered apps · LLM agents" },
  { term: "Exploring", value: "Generative AI · RAG · Backend systems" },
  { term: "Open to", value: "Freelance work · Internships · Collaborations" },
];

/**
 * About. One transition on arrival — the section opens out from an inset,
 * rounded panel to full-bleed as it scrolls in — then a calm, static page.
 */
export function About() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.85],
    [
      "inset(140px 7vw 0px 7vw round 48px)",
      "inset(0px 0vw 0px 0vw round 0px)",
    ],
  );

  return (
    <section ref={ref} id="about" aria-labelledby="about-heading">
      <motion.div
        className="relative bg-fg text-bg dark:bg-[#1a1a18] dark:text-fg"
        style={reduce ? undefined : { clipPath }}
      >
        {/* dark mode only: moonlight pooling from the top + a faint dot grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden dark:block"
          style={{
            background:
              "radial-gradient(ellipse 55% 40% at 78% 0%, rgba(236,236,205,0.09), transparent 70%), radial-gradient(ellipse 30% 25% at 10% 100%, rgba(255,74,61,0.07), transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden opacity-[0.06] dark:block"
          style={{
            backgroundImage: "radial-gradient(rgb(240 237 231) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "linear-gradient(to bottom, black, transparent 70%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 70%)",
          }}
        />
        <div className="relative px-5 pb-24 pt-28 md:px-10 md:pb-36 md:pt-40">
          {/* label row */}
          <div className="flex items-center justify-between border-b border-bg/15 pb-5 dark:border-fg/15">
            <span className={label}>(03) — About</span>
            <span className={`${label} opacity-60`}>New Delhi, India</span>
          </div>

          {/* tagline */}
          <h2
            id="about-heading"
            className="mt-14 font-display text-[clamp(2.25rem,13.5vw,12rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] [font-stretch:115%] md:mt-20"
          >
            {/* in dark mode the first line turns into outlined type */}
            <span className="dark:text-transparent dark:[-webkit-text-stroke:1.5px_var(--fg)] md:dark:[-webkit-text-stroke:2px_var(--fg)]">
              Hi, I&apos;m
            </span>
            <br />
            Tushar<span className="text-accent">.</span>
          </h2>

          <div className="mt-16 grid grid-cols-1 gap-14 md:mt-24 md:grid-cols-12 md:gap-10">
            {/* facts */}
            <dl className="md:col-span-6">
              {FACTS.map((f) => (
                <div
                  key={f.term}
                  className="grid grid-cols-1 gap-1.5 border-t border-bg/15 py-5 dark:border-fg/15 sm:grid-cols-[9rem_1fr] sm:gap-6 md:py-6"
                >
                  <dt className={`${label} opacity-60`}>{f.term}</dt>
                  <dd>
                    <span className="font-display text-lg font-bold uppercase leading-tight tracking-[-0.01em] md:text-xl">
                      {f.value}
                    </span>
                    {f.note && (
                      <span className="mt-1.5 block text-[14px] leading-relaxed opacity-60">
                        {f.note}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            {/* story */}
            <div className="md:col-span-5 md:col-start-8">
              <p className="text-lg leading-[1.6] opacity-80 md:text-xl">
                I&apos;m a curious mind with a builder&apos;s mindset. I love
                exploring how things work, experimenting with AI, and turning
                interesting ideas into practical solutions. From building
                backend systems to creating AI-powered applications, I&apos;m
                always learning, building, and looking for the next problem
                worth solving.
              </p>
              <p className="mt-10 border-l-2 border-accent pl-5 font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.03em]">
                I don&apos;t just want to write code. I want to build things
                that matter.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
