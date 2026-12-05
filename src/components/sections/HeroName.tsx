"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { setMelting } from "@/lib/melt";

/** Timing (ms). Each phrase is fully sharp for HOLD; ≈4.9s per phrase in total. */
const HOLD = 3300;
const MELT_OUT = 700;
const MELT_IN = 900;

const FILTER_ID = "liquid-melt";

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

const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Centred hero headline with a liquid "melt" transition:
 * the letters smear sideways, tear into blobs, then re-form as the next phrase.
 *
 * How: an SVG filter (turbulence noise → displacement, then a blur + alpha
 * threshold "goo" pass for crisp blob edges). Its strength is animated with
 * requestAnimationFrame. The filter is removed entirely while text is at rest,
 * so the type stays razor sharp and costs nothing.
 */
export function HeroName() {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);

  const reduce = useReducedMotion();
  const inView = useInView(h1Ref);
  const [index, setIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0); // restarts the progress bar

  // Scroll drift: lines move apart and bleed off the edges.
  const { scrollYProgress } = useScroll({ target: h1Ref, offset: ["start start", "end start"] });
  const driftRight = useTransform(scrollYProgress, [0, 1], ["0vw", "14vw"]);
  const driftLeft = useTransform(scrollYProgress, [0, 1], ["0vw", "-14vw"]);

  // Melt engine
  useEffect(() => {
    const text = textRef.current;
    if (!text) return;

    if (reduce) {
      text.style.filter = "none";
      text.style.opacity = "1";
      return;
    }
    if (!inView) return;

    let cancelled = false;
    let raf = 0;
    const fontSize = () => parseFloat(getComputedStyle(text).fontSize) || 100;

    const apply = (v: number, time: number) => {
      if (v <= 0.002) {
        text.style.filter = "none";
        text.style.opacity = "1";
        setMelting(false);
        return;
      }
      const fs = fontSize();
      setMelting(true);
      text.style.filter = `url(#${FILTER_ID})`;
      // Slowly shifting noise = the "flowing liquid" look.
      const s = time / 1000;
      turbRef.current?.setAttribute(
        "baseFrequency",
        `${(0.003 + 0.001 * Math.sin(s * 1.7)).toFixed(4)} ${(0.035 + 0.008 * Math.cos(s * 1.3)).toFixed(4)}`,
      );
      dispRef.current?.setAttribute("scale", String(v * fs * 0.7));
      blurRef.current?.setAttribute("stdDeviation", String(v * fs * 0.035));
      text.style.opacity = String(1 - 0.9 * smoothstep(0.82, 1, v));
    };

    const tween = (ms: number, from: number, to: number, ease: (t: number) => number) =>
      new Promise<void>((resolve) => {
        const start = performance.now();
        const step = (now: number) => {
          if (cancelled) return resolve();
          const t = Math.min(1, (now - start) / ms);
          apply(from + (to - from) * ease(t), now);
          if (t < 1) raf = requestAnimationFrame(step);
          else resolve();
        };
        raf = requestAnimationFrame(step);
      });

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = setTimeout(resolve, ms);
        if (cancelled) clearTimeout(id);
      });

    (async () => {
      // First appearance: form out of the liquid.
      if (text.dataset.formed !== "1") {
        text.dataset.formed = "1";
        apply(1, performance.now());
        await tween(MELT_IN + 300, 1, 0, easeOut);
      }
      setCycleKey((k) => k + 1);
      while (!cancelled) {
        await wait(HOLD);
        if (cancelled) break;
        await tween(MELT_OUT, 0, 1, easeIn);
        if (cancelled) break;
        setIndex((i) => (i + 1) % PHRASES.length);
        setCycleKey((k) => k + 1);
        await tween(MELT_IN, 1, 0, easeOut);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      apply(0, 0);
    };
  }, [reduce, inView]);

  const {
    lines: [first, second],
    scale = 1,
  } = PHRASES[index];

  return (
    <div className="flex w-full flex-col items-center">
      {/* The liquid filter (invisible; referenced by CSS) */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter
          id={FILTER_ID}
          x="-15%"
          y="-40%"
          width="130%"
          height="180%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency="0.003 0.035"
            numOctaves={2}
            seed={7}
            result="noise"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
            result="melted"
          />
          <feGaussianBlur ref={blurRef} in="melted" stdDeviation="0" result="soft" />
          {/* Alpha threshold: turns soft blur back into crisp-edged blobs */}
          <feColorMatrix
            in="soft"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
          />
        </filter>
      </svg>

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

        <span
          ref={textRef}
          aria-hidden
          className="absolute inset-0 flex flex-col justify-center opacity-0 motion-reduce:opacity-100"
          style={{ fontSize: `${scale}em` }}
        >
          <motion.span className="block" style={reduce ? undefined : { x: driftRight }}>
            {first}
          </motion.span>
          <motion.span className="block" style={reduce ? undefined : { x: driftLeft }}>
            {second}
          </motion.span>
        </span>
      </h1>

      {/* Phrase counter + progress */}
      <div
        aria-hidden
        className="mt-6 flex items-center gap-3 font-display text-[12px] font-medium uppercase tabular-nums tracking-[0.04em] text-muted md:mt-8"
      >
        <span className="text-fg">{String(index + 1).padStart(2, "0")}</span>
        <span className="relative block h-px w-16 overflow-hidden bg-line">
          {!reduce && cycleKey > 0 && (
            <motion.span
              key={cycleKey}
              className="absolute inset-y-0 left-0 block w-full origin-left bg-accent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: (HOLD + MELT_OUT) / 1000, ease: "linear" }}
            />
          )}
        </span>
        <span>{String(PHRASES.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
