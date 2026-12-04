"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { experience, type Entry } from "@/content/experience";
import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";

const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";

/**
 * Experience as a timeline. A thin line draws down the list as you scroll,
 * and each entry's dot lights up red when the line reaches it.
 */
export function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 60%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="px-5 py-24 md:px-10 md:py-36"
    >
      {/* Header */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-9">
          <FadeUp trigger="view" className={`${label} mb-5 text-muted`}>
            (05) — Experience
          </FadeUp>
          <LineReveal
            as="h2"
            trigger="view"
            ariaLabel="Experience"
            className="font-display text-[clamp(1.5rem,8.6vw,8.75rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] [font-stretch:112%]"
            lines={["Experience"]}
          />
        </div>
        <FadeUp trigger="view" delay={0.2} className="md:col-span-3 md:pb-3">
          <p className="max-w-sm text-[15px] leading-relaxed text-muted md:ml-auto md:text-base">
            Where I&apos;ve learned by building — internships, study and the
            community around it.
          </p>
        </FadeUp>
      </div>

      {/* Timeline */}
      <ol ref={listRef} className="relative mt-16 md:mt-24">
        {/* track + drawn line (sits in the dot column) */}
        <span
          aria-hidden
          className="absolute bottom-0 left-[5px] top-0 w-px bg-line md:left-[calc(25%+5px)]"
        />
        <motion.span
          aria-hidden
          className="absolute bottom-0 left-[5px] top-0 w-px origin-top bg-fg md:left-[calc(25%+5px)]"
          style={{ scaleY: progress }}
        />

        {experience.map((e, i) => (
          <Row key={`${e.org}-${e.role}`} entry={e} last={i === experience.length - 1} />
        ))}
      </ol>
    </section>
  );
}

function Row({ entry: e, last }: { entry: Entry; last: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const lit = useInView(ref, { margin: "0px 0px -40% 0px" });

  return (
    <li
      ref={ref}
      className={`relative grid grid-cols-1 pl-9 md:grid-cols-4 md:pl-0 ${last ? "" : "pb-16 md:pb-24"}`}
    >
      {/* dot */}
      <span
        aria-hidden
        className="absolute left-0 top-1.5 grid size-[11px] place-items-center md:left-1/4"
      >
        <span
          className={`size-[11px] rounded-full border transition-colors duration-500 ${
            lit ? "border-accent bg-accent" : "border-fg/40 bg-bg"
          }`}
        />
        {/* one soft ping when it lights up */}
        <motion.span
          className="absolute size-[11px] rounded-full bg-accent"
          initial={false}
          animate={lit ? { scale: [1, 3], opacity: [0.5, 0] } : { scale: 1, opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </span>

      {/* when */}
      <FadeUp trigger="view" className="md:pr-10">
        <div className={`${label}`}>{e.period}</div>
        <div className={`${label} mt-1.5 text-muted`}>{e.kind}</div>
      </FadeUp>

      {/* what */}
      <FadeUp trigger="view" delay={0.08} className="mt-4 md:col-span-3 md:mt-0 md:pl-14">
        <h3 className="font-display text-[clamp(1.6rem,3.4vw,3rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em]">
          {e.role}
        </h3>
        <div className="mt-3 text-[15px] md:text-base">
          <span className="font-semibold">{e.org}</span>
          {e.place && <span className="text-muted"> · {e.place}</span>}
        </div>

        <ul className="mt-6 max-w-2xl space-y-2.5">
          {e.points.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-muted">
              <span className="mt-[0.65em] h-px w-3 shrink-0 bg-accent" />
              {p}
            </li>
          ))}
        </ul>

        {e.tags && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {e.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-line px-3 py-1 font-display text-[11px] font-medium uppercase tracking-[0.04em]"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
      </FadeUp>
    </li>
  );
}
