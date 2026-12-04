"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import clsx from "clsx";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  /** Each entry is rendered on its own masked line. */
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "p" | "div";
  /** Accessible name when lines don't read naturally when joined. */
  ariaLabel?: string;
  /** "mount" plays on page load; "view" plays when scrolled into view. */
  trigger?: "mount" | "view";
};

/**
 * Text rises line-by-line from behind a mask.
 * Respects prefers-reduced-motion (renders statically).
 */
export function LineReveal({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.08,
  as = "div",
  ariaLabel,
  trigger = "mount",
}: Props) {
  const reduce = useReducedMotion();
  const Tag = as;
  // Observe the (unclipped) wrapper: the masked lines themselves start fully
  // clipped, so an observer on them would never fire.
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const play = trigger === "mount" || inView;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      aria-label={ariaLabel}
    >
      {lines.map((line, i) => (
        <span
          key={i}
          aria-hidden={ariaLabel ? true : undefined}
          className="block overflow-hidden pb-[0.08em] -mb-[0.08em]"
        >
          <motion.span
            className={clsx("block will-change-transform", lineClassName)}
            initial={reduce ? false : { y: "110%" }}
            animate={play ? { y: "0%" } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
