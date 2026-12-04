"use client";

import { useId, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { motion } from "motion/react";
import { applyTheme } from "@/lib/theme";

const EASE = [0.22, 1, 0.36, 1] as const;
const KNOB_SPRING = { type: "spring", stiffness: 260, damping: 24 } as const;

// Read the theme straight from <html class="dark"> so it's always in sync
// with the pre-paint script.
function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

/* ---- artwork palette (fixed colours: the switch is an illustration) ---- */
const C = {
  border: "#161616",
  skyTrack: "#9fd3ec",
  nightTrack: "#3b3e42",
  sun: "#ffc93c",
  sunRim: "#f0a12a",
  moon: "#e6e7c9",
  moonRim: "#c9caa5",
  cloud: "#ffffff",
  star: "#ffffff",
};

// Star field on the right half (cx, cy, r) — dark mode
const STARS: [number, number, number][] = [
  [37, 9, 1.5],
  [45, 15.5, 0.9],
  [53.5, 8, 1.4],
  [56, 18.5, 1.5],
  [47.5, 23.5, 1.1],
  [37.5, 24, 1.6],
];

// Cloud puffs on the left half — light mode
const CLOUDS: [number, number, number][] = [
  [10, 21, 3.4],
  [14.5, 19, 4.2],
  [19.5, 21, 3.2],
  [21, 11, 2.2],
  [24, 10, 2.8],
  [27, 11.2, 2],
];

/**
 * Pill switch: sun on a sky track ⇄ moon on a starry night track.
 * On click the new theme floods out of the switch as an expanding circle until
 * it reaches the farthest corner (View Transitions API). In dark mode a faint
 * beam of moonlight falls from the moon onto the page.
 */
export function ThemeToggle({
  className = "",
  moonlight = true,
}: {
  className?: string;
  /** The beam of moonlight under the switch (hero only). */
  moonlight?: boolean;
}) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const clipId = `tt-track-${useId().replace(/:/g, "")}`;

  const toggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || reduce) {
      applyTheme(next);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => applyTheme(next));
    });
    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
      },
      {
        duration: 900,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  };

  return (
    <div className={`relative ${className}`}>
      {moonlight && <Moonlight on={isDark} />}

      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Dark mode"
        onClick={toggle}
        className="relative block h-8 w-16 rounded-full transition-transform duration-300 ease-[var(--ease-out)] hover:scale-[1.06] active:scale-95"
      >
        <svg viewBox="0 0 64 32" className="size-full overflow-visible">
          <defs>
            <clipPath id={clipId}>
              <rect x="1.5" y="1.5" width="61" height="29" rx="14.5" />
            </clipPath>
          </defs>

          {/* track */}
          <motion.rect
            x="1.5"
            y="1.5"
            width="61"
            height="29"
            rx="14.5"
            initial={false}
            animate={{ fill: isDark ? C.nightTrack : C.skyTrack }}
            transition={{ duration: 0.6, ease: EASE }}
          />

          <g clipPath={`url(#${clipId})`}>
            {/* clouds drift out to the left in dark mode */}
            <motion.g
              initial={false}
              animate={isDark ? { x: -26, opacity: 0 } : { x: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              {CLOUDS.map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill={C.cloud} />
              ))}
            </motion.g>

            {/* stars pop in, staggered */}
            {STARS.map(([cx, cy, r], i) => (
              <motion.circle
                key={i}
                cx={cx}
                cy={cy}
                fill={C.star}
                initial={false}
                animate={isDark ? { r, opacity: 1 } : { r: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: isDark ? 0.25 + i * 0.05 : 0 }}
              />
            ))}
          </g>

          {/* knob: sun on the right (light) → moon on the left (dark) */}
          <motion.g initial={false} animate={{ x: isDark ? 0 : 32 }} transition={KNOB_SPRING}>
            <motion.circle
              cx="16"
              cy="16"
              r="10.5"
              strokeWidth="1.6"
              initial={false}
              animate={{
                fill: isDark ? C.moon : C.sun,
                stroke: isDark ? C.moonRim : C.sunRim,
              }}
              transition={{ duration: 0.5, ease: EASE }}
            />
            {/* craters */}
            <motion.g
              fill="none"
              stroke={C.moonRim}
              strokeWidth="1.3"
              initial={false}
              animate={{ opacity: isDark ? 1 : 0, scale: isDark ? 1 : 0.4 }}
              transition={{ duration: 0.45, ease: EASE, delay: isDark ? 0.15 : 0 }}
            >
              <circle cx="20" cy="11.5" r="2.4" />
              <circle cx="17.5" cy="21.5" r="1.6" />
              <circle cx="10.2" cy="12.8" r="1.1" />
            </motion.g>
          </motion.g>

          {/* outline drawn last so it sits on top */}
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="29"
            rx="14.5"
            fill="none"
            stroke={C.border}
            strokeWidth="3"
          />
        </svg>
      </button>
    </div>
  );
}

/**
 * A faint cone of moonlight falling from the moon (left end of the switch)
 * down onto the page. Purely decorative, never blocks clicks.
 */
function Moonlight({ on }: { on: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-4 top-4 h-[520px] mix-blend-screen w-[300px] -translate-x-1/2 md:h-[760px] md:w-[460px]"
      initial={false}
      animate={{ opacity: on ? 1 : 0, scaleY: on ? 1 : 0.6 }}
      transition={{ duration: on ? 1.6 : 0.3, ease: EASE, delay: on ? 0.55 : 0 }}
      style={{ transformOrigin: "50% 0%" }}
    >
      {/* soft glow pooling around the moon */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 22% 9% at 50% 0%, rgba(236,236,205,0.24), transparent 70%), radial-gradient(ellipse 48% 60% at 50% 0%, rgba(236,236,205,0.07), transparent 72%)",
        }}
      />
      {/* thin rays, slowly breathing */}
      <div
        className="absolute inset-0 animate-[moon-rays_7s_ease-in-out_infinite]"
        style={{
          background:
            "conic-gradient(from 152deg at 50% 0%, transparent 0deg, rgba(236,236,205,0.05) 6deg, transparent 11deg, transparent 17deg, rgba(236,236,205,0.07) 22deg, transparent 27deg, rgba(236,236,205,0.035) 33deg, transparent 38deg, transparent 44deg, rgba(236,236,205,0.055) 49deg, transparent 54deg, transparent 360deg)",
          maskImage: "radial-gradient(ellipse 60% 100% at 50% 0%, black 10%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 100% at 50% 0%, black 10%, transparent 80%)",
        }}
      />
    </motion.div>
  );
}
