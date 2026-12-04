"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** "mount" plays on page load; "view" plays when scrolled into view. */
  trigger?: "mount" | "view";
};

/** Gentle fade + rise, used for supporting text after headlines land. */
export function FadeUp({ children, className, delay = 0, trigger = "mount" }: Props) {
  const reduce = useReducedMotion();
  const shown = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      {...(trigger === "view"
        ? { whileInView: shown, viewport: { once: true, margin: "-10% 0px" } }
        : { animate: shown })}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
