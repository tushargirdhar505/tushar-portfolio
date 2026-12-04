"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";
import { DotField } from "@/components/motion/DotField";
import { scrollToTarget } from "@/lib/scroll";
import { Magnetic } from "@/components/motion/Magnetic";

const EASE = [0.22, 1, 0.36, 1] as const;
const EMAIL = "tushargirdhar505@gmail.com";
const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";

const LINKS = [
  {
    name: "GitHub",
    handle: "@tushargirdhar505",
    href: "https://github.com/tushargirdhar505",
  },
  {
    name: "LinkedIn",
    handle: "Tushar Girdhar",
    href: "https://www.linkedin.com/in/tushar-girdhar-b331742a5/",
  },
];

export function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const toTop = () => scrollToTarget(0);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="overflow-x-clip px-5 pt-24 md:px-10 md:pt-36"
    >
      <FadeUp trigger="view" className={`${label} mb-5 text-muted`}>
        (06) — Contact
      </FadeUp>
      <div className="relative">
        {/* 3D dot sphere to the right of the tagline */}
        <FadeUp
          trigger="view"
          delay={0.2}
          className="pointer-events-none absolute -right-8 top-1/2 size-[62vw] -translate-y-1/2 opacity-35 sm:size-[52vw] sm:opacity-60 md:-right-4 md:size-[min(42vw,560px)] md:opacity-100"
        >
          <DotField className="size-full" />
        </FadeUp>
        <div className="relative">
          <LineReveal
            as="h2"
            trigger="view"
            ariaLabel="Let's build something together."
            className="font-display text-[clamp(2.1rem,10vw,10rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] [font-stretch:112%]"
            lines={[
              "Let's build",
              "something",
              <>
                together<span className="text-accent">.</span>
              </>,
            ]}
          />
        </div>
      </div>

      {/* Email — first, slightly larger than the other links */}
      <FadeUp trigger="view" delay={0.1} className="mt-14 md:mt-20">
        <div className="border-t border-line pt-6 md:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`${label} flex items-center gap-2 text-muted`}>
              <span className="size-1.5 rounded-full bg-accent" />
              Email
            </span>
            <span className={`${label} text-muted`}>
              Freelance · Internships · Collaborations
            </span>
          </div>

          <a
            href={`mailto:${EMAIL}`}
            data-cursor
            className="group relative mt-6 block w-fit max-w-full font-display text-[clamp(1.05rem,4.4vw,4rem)] font-bold leading-none tracking-[-0.035em] md:mt-8"
          >
            <span className="break-all sm:break-normal">{EMAIL}</span>
            {/* underline that sweeps in on hover */}
            <span
              aria-hidden
              className="absolute -bottom-2 left-0 h-[2px] w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-x-100 md:-bottom-3 md:h-1"
            />
          </a>

          <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
            <Magnetic>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 font-display text-[13px] font-semibold uppercase tracking-[0.04em] text-bg transition-transform duration-300 hover:-translate-y-0.5"
              >
                Write to me <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={copy}
                className="relative inline-flex min-w-[9.5rem] items-center justify-center gap-2 overflow-hidden rounded-full border border-fg px-5 py-3 font-display text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 hover:bg-fg hover:text-bg"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "done" : "copy"}
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    {copied ? "Copied ✓" : "Copy email"}
                  </motion.span>
                </AnimatePresence>
              </button>
            </Magnetic>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email address copied" : ""}
            </span>
          </div>
        </div>
      </FadeUp>

      {/* Other links */}
      <ul className="mt-10 border-b border-line md:mt-14">
        {LINKS.map((l, i) => (
          <li key={l.name} className="border-t border-line">
            <FadeUp trigger="view" delay={0.05 * i}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                data-cursor
                className="group grid grid-cols-[1fr_auto] items-center gap-4 py-6 md:grid-cols-12 md:py-8"
              >
                <span className="font-display text-[clamp(1.6rem,4vw,3.75rem)] font-extrabold uppercase leading-none tracking-[-0.04em] transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-2 md:col-span-5 md:group-hover:translate-x-4">
                  {l.name}
                </span>
                <span
                  className={`${label} col-start-1 row-start-2 text-muted transition-colors group-hover:text-fg md:col-span-5 md:col-start-auto md:row-start-auto`}
                >
                  {l.handle}
                </span>
                <span className="row-span-2 grid size-11 place-items-center justify-self-end rounded-full border border-line transition-colors duration-300 group-hover:border-fg group-hover:bg-fg group-hover:text-bg md:col-span-2 md:row-span-1 md:size-14">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-5 transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-45"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </FadeUp>
          </li>
        ))}
      </ul>

      {/* Footer */}
      <footer className="mt-24 flex flex-col-reverse items-start justify-between gap-10 border-t border-line py-8 md:mt-36 md:flex-row md:items-center">
        <div
          className={`${label} flex flex-col gap-1.5 text-muted md:flex-row md:gap-8`}
        >
          <span>© 2026 Tushar Girdhar</span>
          <span>Designed &amp; built with care in New Delhi</span>
        </div>

        <Magnetic strength={0.3}>
          <button
            type="button"
            onClick={toTop}
            data-cursor
            className="group inline-flex items-center gap-4"
          >
            <span className={label}>Back to top</span>
            <span className="grid size-14 place-items-center overflow-hidden rounded-full border border-fg transition-colors duration-300 group-hover:bg-fg group-hover:text-bg">
              {/* arrow slides out the top and back in from below */}
              <span className="relative block size-5 overflow-hidden">
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 size-5 transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 size-5 translate-y-6 transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-y-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </span>
            </span>
          </button>
        </Magnetic>
      </footer>
    </section>
  );
}
