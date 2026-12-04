"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { stack } from "@/content/stack";
import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";

const EASE = [0.22, 1, 0.36, 1] as const;
const HIGHLIGHT = { type: "spring", stiffness: 380, damping: 34 } as const;
const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Tech stack as a list of categories. The chosen one is highlighted by a
 * solid block that slides between rows; its skills appear alongside
 * (desktop) or right under the row (mobile).
 */
export function Stack() {
  const [active, setActive] = useState(0);
  const [canHover, setCanHover] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const n = stack.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const group = stack[active];

  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="px-5 py-24 md:px-10 md:py-36"
    >
      {/* Header */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <FadeUp trigger="view" className={`${label} mb-5 text-muted`}>
            (04) — Stack
          </FadeUp>
          <LineReveal
            as="h2"
            trigger="view"
            ariaLabel="Tech stack"
            className="font-display text-[clamp(3rem,9vw,9rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] [font-stretch:112%]"
            lines={["Tech", "Stack"]}
          />
        </div>
        <FadeUp trigger="view" delay={0.2} className="md:col-span-4 md:pb-3">
          <p className="max-w-sm text-[15px] leading-relaxed text-muted md:ml-auto md:text-base">
            The tools I reach for — from Python and deep learning to LLM
            agents, APIs and databases. Pick a category.
          </p>
        </FadeUp>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-10 md:mt-20 md:grid-cols-12 md:gap-10">
        {/* Categories */}
        <FadeUp trigger="view" className="md:col-span-6">
          <div
            role="tablist"
            aria-label="Skill categories"
            aria-orientation="vertical"
            className="border-b border-line"
          >
            {stack.map((g, i) => {
              const isActive = i === active;
              return (
                <div key={g.id} className="border-t border-line">
                  <button
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`stack-tab-${g.id}`}
                    aria-selected={isActive}
                    aria-controls="stack-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActive(i)}
                    onPointerEnter={() => canHover && setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="group relative flex w-full items-center gap-5 px-3 py-5 text-left md:gap-8 md:px-5 md:py-6"
                  >
                    {/* the highlight: one block that slides to the chosen row */}
                    {isActive && (
                      <motion.span
                        layoutId="stack-highlight"
                        aria-hidden
                        className="absolute inset-0 bg-fg"
                        transition={HIGHLIGHT}
                      />
                    )}
                    <span
                      className={`${label} relative transition-colors duration-300 ${
                        isActive ? "text-bg/60" : "text-muted"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`relative flex-1 font-display text-[clamp(1.4rem,3vw,2.6rem)] font-extrabold uppercase leading-none tracking-[-0.03em] transition-[color,translate] duration-300 ease-[var(--ease-out)] ${
                        isActive ? "translate-x-2 text-bg" : "text-fg group-hover:translate-x-1"
                      }`}
                    >
                      {g.title}
                    </span>
                    <span
                      className={`${label} relative transition-colors duration-300 ${
                        isActive ? "text-bg" : "text-muted"
                      }`}
                    >
                      {pad(g.items.length)}
                    </span>
                  </button>

                  {/* mobile: skills open right under the chosen row */}
                  <div className="md:hidden">
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key="m"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 pb-6 pt-5">
                            <p className="text-[15px] text-muted">{g.blurb}</p>
                            <Pills items={g.items} id={g.id} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </FadeUp>

        {/* Desktop panel */}
        <div className="hidden md:col-span-5 md:col-start-8 md:block">
          <div
            id="stack-panel"
            role="tabpanel"
            aria-labelledby={`stack-tab-${group.id}`}
            className="sticky top-24 min-h-[360px] border-t border-line pt-6"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div className={`${label} text-accent`}>
                  {pad(active + 1)} / {pad(stack.length)}
                </div>
                <h3 className="mt-3 font-display text-4xl font-black uppercase leading-[0.95] tracking-[-0.03em] lg:text-5xl">
                  {group.title}
                </h3>
                <p className="mt-4 text-base text-muted">{group.blurb}</p>
                <Pills items={group.items} id={group.id} large />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pills({
  items,
  id,
  large = false,
}: {
  items: string[];
  id: string;
  large?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <ul className={`flex flex-wrap ${large ? "mt-8 gap-2.5" : "mt-4 gap-2"}`}>
      {items.map((s, i) => (
        <motion.li
          key={`${id}-${s}`}
          initial={reduce ? false : { opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE, delay: 0.05 + i * 0.035 }}
          className={`rounded-full border border-line transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg ${
            large
              ? "px-4 py-2 font-display text-[13px] font-semibold uppercase tracking-[0.03em]"
              : "px-3 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.03em]"
          }`}
        >
          {s}
        </motion.li>
      ))}
    </ul>
  );
}
