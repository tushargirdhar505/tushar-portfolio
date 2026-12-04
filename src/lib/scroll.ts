import type Lenis from "lenis";

/**
 * One shared smooth-scroll instance (set by <SmoothScroll />), plus helpers
 * that work with or without it (no Lenis under reduced motion).
 */
let lenis: Lenis | null = null;
let locks = 0;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

/** Scroll to a selector, element or y position. */
export function scrollToTarget(target: string | HTMLElement | number) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4 });
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (typeof target === "number") window.scrollTo({ top: target, behavior });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior });
  }
}

/** Freeze page scrolling (dialogs, menus). Nested calls are counted. */
export function lockScroll() {
  if (locks++ === 0) {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
  }
}

export function unlockScroll() {
  if (locks === 0) return;
  if (--locks === 0) {
    document.documentElement.style.overflow = "";
    lenis?.start();
  }
}
