"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";

/** Timing (ms). Each phrase rests sharp for HOLD, then hands over to the next. */
const HOLD = 3200;
const SWAP = 1100; // the letter hand-over, end to end
const CYCLE = HOLD + SWAP;

/**
 * Each phrase is two lines, so the type stays huge and the block never jumps.
 * `scale` shrinks longer phrases so they still fit on one line each.
 */
const PHRASES: { lines: [string, string]; scale?: number }[] = [
  { lines: ["Tushar", "Girdhar"] },
  { lines: ["AI & ML", "Engineer"] },
  { lines: ["Building", "AI Agents"] },
  { lines: ["Turning Ideas", "Into Products"], scale: 0.62 },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Letters leave by drifting up into a soft blur, while the next phrase's
 * letters rise out of a blur and settle sharp, one after another.
 * Only blur, opacity and transform are animated: the graphics card handles
 * these, so it stays smooth in every browser (Safari included).
 */
const letter: Variants = {
  hidden: {
    opacity: 0,
    filter: "blur(18px)",
    transform: "translateY(0.32em) scale(1.06)",
  },
  show: (i: number) => ({
    opacity: 1,
    filter: "blur(0px)",
    transform: "translateY(0em) scale(1)",
    transition: { duration: 0.9, ease: EASE, delay: 0.28 + i * 0.035 },
  }),
  gone: (i: number) => ({
    opacity: 0,
    filter: "blur(16px)",
    transform: "translateY(-0.22em) scale(0.97)",
    transition: { duration: 0.55, ease: [0.55, 0, 0.75, 0.2], delay: i * 0.022 },
  }),
};

function Line({ text, from }: { text: string; from: number }) {
  return (
    <>
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          custom={from + i}
          variants={letter}
          className="inline-block"
          style={{ willChange: "transform, filter, opacity" }}
        >
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </>
  );
}

export function HeroName() {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(h1Ref);
  const [index, setIndex] = useState(0);

  // Scroll drift: lines move apart and bleed off the edges.
  const { scrollYProgress } = useScroll({ target: h1Ref, offset: ["start start", "end start"] });
  const driftRight = useTransform(scrollYProgress, [0, 1], ["0vw", "14vw"]);
  const driftLeft = useTransform(scrollYProgress, [0, 1], ["0vw", "-14vw"]);

  // Next phrase every CYCLE while the hero is on screen.
  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % PHRASES.length), CYCLE);
    return () => clearInterval(id);
  }, [reduce, inView]);

  const {
    lines: [first, second],
    scale = 1,
  } = PHRASES[index];

  return (
    <div className="flex w-full flex-col items-center">
      <h1
        ref={h1Ref}
        className="relative w-full font-display font-black uppercase leading-[0.86] tracking-[-0.045em] [font-stretch:118%] whitespace-nowrap text-center select-none text-[clamp(2.6rem,11.2vw,17rem)]"
      >
        <span className="sr-only">Tushar Girdhar — AI &amp; ML Engineer</span>
        {/* Reserve two lines of height so the layout never shifts */}
        <span aria-hidden className="invisible block">
          <span className="block">X</span>
          <span className="block">X</span>
        </span>

        {reduce ? (
          <span aria-hidden className="absolute inset-0 flex flex-col justify-center">
            <span className="block">{PHRASES[0].lines[0]}</span>
            <span className="block">{PHRASES[0].lines[1]}</span>
          </span>
        ) : (
          <AnimatePresence initial>
            <motion.span
              key={index}
              aria-hidden
              initial="hidden"
              animate="show"
              exit="gone"
              className="absolute inset-0 flex flex-col justify-center"
              style={{ fontSize: `${scale}em` }}
            >
              <motion.span className="block" style={{ x: driftRight }}>
                <Line text={first} from={0} />
              </motion.span>
              <motion.span className="block" style={{ x: driftLeft }}>
                <Line text={second} from={first.length} />
              </motion.span>
            </motion.span>
          </AnimatePresence>
        )}
      </h1>

      {/* Phrase counter + progress */}
      <div
        aria-hidden
        className="mt-6 flex items-center gap-3 font-display text-[12px] font-medium uppercase tabular-nums tracking-[0.04em] text-muted md:mt-8"
      >
        <span className="text-fg">{String(index + 1).padStart(2, "0")}</span>
        <span className="relative block h-px w-16 overflow-hidden bg-line">
          {!reduce && inView && (
            <motion.span
              key={index}
              className="absolute inset-y-0 left-0 block w-full origin-left bg-accent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: CYCLE / 1000, ease: "linear" }}
            />
          )}
        </span>
        <span>{String(PHRASES.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
