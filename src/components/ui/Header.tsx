"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { NAV } from "@/content/nav";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { lockScroll, scrollToTarget, unlockScroll } from "@/lib/scroll";

const EASE = [0.22, 1, 0.36, 1] as const;
const label =
  "font-display text-[12px] font-semibold uppercase tracking-[0.04em]";
const pad = (n: number) => String(n).padStart(2, "0");
const IDS = NAV.map((n) => n.href.slice(1));

/**
 * Floating header that appears once the hero's own top bar has scrolled away.
 * Desktop: links with a pill that slides to the current section.
 * Mobile: a Menu button that opens a full-screen menu.
 */
export function Header() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState("home");
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // Appear after the hero top bar is gone.
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Which section is in the middle of the screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Menu: lock scroll, Esc closes, return focus to the button.
  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const btn = menuBtn.current;
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  // Close the menu if the screen grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const go = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const wasOpen = open;
      setOpen(false);
      history.replaceState(null, "", href);
      // if the menu was open, wait for its scroll lock to be released
      if (wasOpen) requestAnimationFrame(() => requestAnimationFrame(() => scrollToTarget(href)));
      else scrollToTarget(href);
    },
    [open],
  );

  const visible = shown || open;

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-3 z-[60] flex justify-center px-3 md:top-4"
        initial={false}
        animate={visible ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        style={{ pointerEvents: visible ? "auto" : "none" }}
        inert={!visible}
      >
        <div className="flex w-full max-w-5xl items-center justify-between gap-4 rounded-full border border-line bg-bg/80 py-2 pl-5 pr-2 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.25)] backdrop-blur-md md:w-auto md:gap-6">
          <a
            href="#home"
            onClick={(e) => go(e, "#home")}
            className="font-display text-sm uppercase leading-none tracking-[-0.02em] [font-stretch:115%]"
          >
            <span className="font-semibold">Tushar</span>
            <span className="font-light">Girdhar</span>
          </a>

          {/* desktop links */}
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center">
              {NAV.map((n) => {
                const id = n.href.slice(1);
                const active = current === id;
                return (
                  <li key={n.href}>
                    <a
                      href={n.href}
                      onClick={(e) => go(e, n.href)}
                      aria-current={active ? "location" : undefined}
                      className={`${label} relative block rounded-full px-3.5 py-2 transition-colors duration-300 ${
                        active ? "text-bg" : "text-muted hover:text-fg"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-pill"
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-fg"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{n.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle moonlight={false} className="scale-[0.85]" />
            {/* mobile menu button */}
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative grid size-10 place-items-center rounded-full bg-fg text-bg md:hidden"
            >
              <span aria-hidden className="relative block h-3 w-4">
                <span
                  className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-out)] ${
                    open ? "top-1/2 rotate-45" : "top-0.5"
                  }`}
                />
                <span
                  className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-out)] ${
                    open ? "top-1/2 -rotate-45" : "bottom-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* mobile full-screen menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[55] flex flex-col bg-bg px-6 pb-8 pt-28 md:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 44px) 40px)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 44px) 40px)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 44px) 40px)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Sections" className="flex-1">
              <ul>
                {NAV.map((n, i) => {
                  const active = current === n.href.slice(1);
                  return (
                    <li key={n.href} className="overflow-hidden border-b border-line">
                      <motion.a
                        href={n.href}
                        onClick={(e) => go(e, n.href)}
                        aria-current={active ? "location" : undefined}
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.05 }}
                        className="flex items-baseline gap-4 py-3.5"
                      >
                        <span className={`${label} w-6 text-muted`}>{pad(i + 1)}</span>
                        <span className="font-display text-[clamp(2rem,10vw,3rem)] font-black uppercase leading-none tracking-[-0.04em]">
                          {n.label}
                        </span>
                        {active && <span className="ml-auto size-2 self-center rounded-full bg-accent" />}
                      </motion.a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              className={`${label} flex flex-wrap items-center justify-between gap-3 text-muted`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4 }}
            >
              <a href="mailto:tushargirdhar505@gmail.com" className="text-fg">
                tushargirdhar505@gmail.com
              </a>
              <span className="flex gap-5">
                <a href="https://github.com/tushargirdhar505" target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
                <a
                  href="https://www.linkedin.com/in/tushar-girdhar-b331742a5/"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn ↗
                </a>
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
