"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor]";

/**
 * A dotted ring that trails the native arrow (the real cursor is kept for
 * usability). Grows + turns solid red over links/buttons, squeezes on click.
 * Desktop pointer devices only — never rendered on touch screens.
 */
export function Cursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // Soft spring = the trailing "lag" behind the arrow.
  const spring = { stiffness: 380, damping: 32, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const el = e.target as Element | null;
      setHovering(!!el?.closest?.(INTERACTIVE));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = hovering ? 64 : 38;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2"
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.8 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <svg
          viewBox="0 0 100 100"
          className={`size-full overflow-visible ${reduce ? "" : "animate-[spin_9s_linear_infinite]"}`}
          style={{ animationDuration: hovering ? "3s" : undefined }}
        >
          {/* dotted ring */}
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={hovering ? "var(--accent)" : "var(--fg)"}
            strokeWidth={hovering ? 2.2 : 2.6}
            strokeLinecap="round"
            strokeDasharray={hovering ? "0.1 7" : "0.1 11"}
            vectorEffect="non-scaling-stroke"
            className="transition-[stroke] duration-300"
          />
          {/* accent dot that appears on hover */}
          <motion.circle
            cx="50"
            cy="50"
            fill="var(--accent)"
            animate={{ r: hovering ? 5 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}
