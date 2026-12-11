"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { projects, type Project } from "@/content/projects";
import { ProjectCover } from "@/components/work/ProjectCover";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { Magnetic } from "@/components/motion/Magnetic";
import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPIN = { type: "spring", stiffness: 70, damping: 18, mass: 1 } as const;
const AUTOPLAY_MS = 5000;
const N = projects.length;

const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";
const pad = (n: number) => String(n).padStart(2, "0");

/** Wrap d into (-N/2, N/2] so every card takes the short way round. */
const wrapOffset = (d: number) => {
  const m = (((d % N) + N) % N) as number;
  return m > N / 2 ? m - N : m;
};
/** Index of the card currently at the front for a (float) ring position. */
const frontIndex = (p: number) => ((Math.round(p) % N) + N) % N;

export function Work() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: "-20% 0px" });

  // Ring position, measured in "cards": 0 = first card in front, 1 = second…
  const pos = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [radius, setRadius] = useState(360);

  // Keep the "active" label in sync with the ring.
  useEffect(() => pos.on("change", (p) => setActive(frontIndex(p))), [pos]);

  // Ring radius follows the stage width.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setRadius(Math.min(w * 0.34, 430));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const goTo = useCallback(
    (target: number) => {
      if (reduce) pos.set(target);
      else animate(pos, target, SPIN);
    },
    [pos, reduce],
  );

  // Step by ±1 from wherever the ring is heading.
  const step = useCallback(
    (dir: 1 | -1) => goTo(Math.round(pos.get()) + dir),
    [goTo, pos],
  );

  // Rotate to card i the short way round.
  const focusCard = (i: number) => {
    const p = Math.round(pos.get());
    goTo(p + wrapOffset(i - frontIndex(p)));
  };

  // Gentle autoplay while visible and untouched.
  useEffect(() => {
    if (reduce || !inView || hovering || dragging || open !== null) return;
    const id = window.setInterval(() => step(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [reduce, inView, hovering, dragging, open, step]);

  /* ---- trackpad: two-finger left/right swipe spins the ring ---- */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let settle: number | undefined;
    const onWheel = (e: WheelEvent) => {
      // Only take over clearly sideways gestures; vertical scroll stays the page's.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.deltaX === 0) return;
      e.preventDefault(); // also stops the browser's back/forward swipe
      pos.stop();
      const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      pos.set(pos.get() + px / (Math.max(radius, 220) * 1.4));
      // Once the fingers (and momentum) stop, snap to the nearest card.
      window.clearTimeout(settle);
      settle = window.setTimeout(() => goTo(Math.round(pos.get())), 140);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settle);
    };
  }, [pos, radius, goTo]);

  /* ---- drag / swipe to spin ---- */
  const drag = useRef<{ x: number; p: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    pos.stop();
    drag.current = { x: e.clientX, p: pos.get(), moved: false };

    const onMove = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = ev.clientX - d.x;
      if (Math.abs(dx) > 6 && !d.moved) {
        d.moved = true;
        setDragging(true);
      }
      if (d.moved) pos.set(d.p - dx / (Math.max(radius, 220) * 1.4));
    };
    const onUp = () => {
      const d = drag.current;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (d?.moved) {
        const v = pos.getVelocity();
        goTo(Math.round(pos.get() + Math.max(-0.6, Math.min(0.6, v * 0.15))));
        // swallow the click that follows a drag
        justDragged.current = true;
        window.setTimeout(() => {
          justDragged.current = false;
          setDragging(false);
        }, 0);
      }
      drag.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onCardClick = (i: number) => {
    if (justDragged.current) return;
    if (i === active) setOpen(i);
    else focusCard(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="overflow-x-clip px-5 py-24 md:px-10 md:py-36"
    >
      {/* Header */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <FadeUp trigger="view" className={`${label} mb-5 text-muted`}>
            (02) — Work
          </FadeUp>
          <div className="flex items-start gap-3">
            <LineReveal
              as="h2"
              trigger="view"
              ariaLabel="Selected work"
              className="font-display text-[clamp(3rem,9vw,9rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] [font-stretch:112%]"
              lines={["Selected", "Work"]}
            />
            <FadeUp
              trigger="view"
              delay={0.3}
              className={`${label} mt-2 text-accent`}
            >
              ({pad(N)})
            </FadeUp>
          </div>
        </div>
        <FadeUp trigger="view" delay={0.2} className="md:col-span-4 md:pb-3">
          <p className="max-w-sm text-[15px] leading-relaxed text-muted md:ml-auto md:text-base">
            A few things I&apos;ve built — from deep learning research to AI
            agents and automation. Spin the ring, open a card.
          </p>
        </FadeUp>
      </div>

      {/* Ring */}
      {/* Card size: fixed on phones; on laptops it follows the screen height
          so the ring and its arrow buttons always fit on one screen. */}
      <FadeUp
        trigger="view"
        delay={0.1}
        className="[--card-h:320px] md:[--card-h:clamp(280px,calc((100svh-200px)*0.62),430px)]"
      >
        <div
          ref={stageRef}
          role="group"
          aria-roledescription="carousel"
          data-lenis-prevent-horizontal
          aria-label="Projects"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          className={`relative mx-auto mt-14 h-[440px] w-full touch-pan-y select-none overscroll-x-none [perspective:1600px] md:mt-12 md:h-[calc(var(--card-h)*1.4)] ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {/* orbit line */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[56%] h-[34%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-line"
            style={{ width: radius * 2.25 }}
          />

          {projects.map((p, i) => (
            <RingCard
              key={p.slug}
              project={p}
              index={i}
              pos={pos}
              radius={radius}
              isActive={i === active}
              onClick={() => onCardClick(i)}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="mx-auto mt-6 flex max-w-xl items-center justify-between gap-6 md:mt-4">
          <RoundButton label="Previous project" onClick={() => step(-1)}>
            <path d="M15 5l-7 7 7 7" />
          </RoundButton>

          <div className="min-w-0 flex-1 text-center" aria-live="polite">
            <div className={`${label} text-muted`}>
              <span className="text-fg">{pad(active + 1)}</span> / {pad(N)}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.button
                key={active}
                type="button"
                data-cursor
                onClick={() => setOpen(active)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="mx-auto mt-1.5 block max-w-full truncate font-display text-[15px] font-bold sm:text-lg uppercase tracking-[-0.01em] underline-offset-4 hover:underline md:text-xl"
              >
                {projects[active].title} ↗
              </motion.button>
            </AnimatePresence>
          </div>

          <RoundButton label="Next project" onClick={() => step(1)}>
            <path d="M9 5l7 7-7 7" />
          </RoundButton>
        </div>
      </FadeUp>

      <ProjectDetail
        index={open}
        onClose={() => setOpen(null)}
        onNavigate={(i) => {
          setOpen(i);
          focusCard(i);
        }}
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */

function RingCard({
  project: p,
  index,
  pos,
  radius,
  isActive,
  onClick,
}: {
  project: Project;
  index: number;
  pos: MotionValue<number>;
  radius: number;
  isActive: boolean;
  onClick: () => void;
}) {
  // Angle of this card around the ring (0 = front).
  const angle = useTransform(
    pos,
    (v) => wrapOffset(index - v) * ((Math.PI * 2) / N),
  );
  const x = useTransform(angle, (a) => Math.sin(a) * radius);
  const z = useTransform(angle, (a) => (Math.cos(a) - 1) * radius * 0.95);
  const y = useTransform(angle, (a) => (1 - Math.cos(a)) * -18);
  const rotateY = useTransform(angle, (a) => Math.sin(a) * 38);
  const opacity = useTransform(
    angle,
    (a) => 0.45 + 0.55 * ((Math.cos(a) + 1) / 2),
  );
  const zIndex = useTransform(angle, (a) => Math.round((Math.cos(a) + 1) * 50));
  const shade = useTransform(angle, (a) => 0.5 * (1 - (Math.cos(a) + 1) / 2));

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 -ml-[calc(var(--card-h)*0.372)] -mt-[calc(var(--card-h)/2)] h-[var(--card-h)] w-[calc(var(--card-h)*0.744)]"
      style={{ x, y, z, rotateY, opacity, zIndex }}
    >
      <motion.button
        type="button"
        data-cursor
        onClick={onClick}
        aria-label={isActive ? `Open ${p.title}` : `Show ${p.title}`}
        aria-current={isActive || undefined}
        className="group relative flex size-full flex-col overflow-hidden rounded-2xl text-left shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45)] outline-offset-4"
        style={{ background: p.tone.bg, color: p.tone.fg }}
        whileHover={isActive ? { y: -8 } : undefined}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {/* art */}
        <div className="relative flex-1" aria-hidden>
          <ProjectCover
            kind={p.cover}
            className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        </div>

        {/* caption */}
        <div
          className="relative border-t px-5 pb-5 pt-4"
          style={{ borderColor: `${p.tone.fg}33` }}
        >
          <div className="flex items-center justify-between font-display text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">
            <span>{pad(index + 1)}</span>
            <span>{p.category}</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <h3 className="font-display text-[22px] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] md:text-[26px]">
              {p.title}
            </h3>
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-300"
              style={{ borderColor: `${p.tone.fg}55` }}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4 transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-45"
              >
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>
        </div>

        {/* darken cards at the back */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: shade }}
        />
      </motion.button>
    </motion.div>
  );
}

function RoundButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Magnetic className="shrink-0">
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="grid size-11 shrink-0 sm:size-12 place-items-center rounded-full border border-line transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg md:size-14"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {children}
        </svg>
      </button>
    </Magnetic>
  );
}

/* ------------------------------------------------------------------ */

function ProjectDetail({
  index,
  onClose,
  onNavigate,
}: {
  index: number | null;
  onClose: () => void;
  onNavigate: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const isOpen = index !== null;

  // Lock page scroll, handle Esc, move focus in and back out.
  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
      returnFocus.current?.focus();
    };
  }, [isOpen, onClose]);

  // Switching project inside the dialog starts from the top.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [index]);

  const p = index !== null ? projects[index] : null;

  return (
    <AnimatePresence>
      {p && index !== null && (
        <motion.div
          key="detail"
          className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-[rgb(10_10_9/0.55)] backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
            className="relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-2xl border border-line bg-bg text-fg shadow-2xl md:rounded-2xl"
            initial={reduce ? false : { y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {/* top bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/90 px-5 py-3.5 backdrop-blur md:px-8">
              <span className="font-display text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">
                {pad(index + 1)} / {pad(N)} — {p.category}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close project"
                className="grid size-10 place-items-center rounded-full border border-line transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={p.slug}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="px-5 pb-8 pt-6 md:px-8 md:pb-10 md:pt-8"
              >
                {/* image */}
                <Showcase project={p} />

                <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-7">
                    <h3
                      id="project-title"
                      className="font-display text-[clamp(2.2rem,5vw,3.75rem)] font-black uppercase leading-[0.9] tracking-[-0.04em] [font-stretch:110%]"
                    >
                      {p.title}
                    </h3>
                    {p.hook && (
                      <p className="mt-3 font-display text-[clamp(1.1rem,2.2vw,1.5rem)] font-bold uppercase leading-tight tracking-[-0.01em] text-accent">
                        {p.hook}
                      </p>
                    )}
                    <p className="mt-5 text-lg leading-[1.5] md:text-xl">
                      {p.summary}
                    </p>

                    <ul className="mt-7 space-y-3">
                      {p.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex gap-3 text-[15px] leading-relaxed text-muted"
                        >
                          <span className="mt-[0.65em] h-px w-3 shrink-0 bg-accent" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-5">
                    <div className={`${label} text-muted`}>Built with</div>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {p.stack.map((s) => (
                        <li
                          key={s}
                          className="rounded-full border border-line px-3 py-1 font-display text-[11px] font-medium uppercase tracking-[0.04em]"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>

                    <div className={`${label} mt-8 text-muted`}>Links</div>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {p.links?.live && (
                        <Magnetic>
                          <a
                            href={p.links.live}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 font-display text-[13px] font-semibold uppercase tracking-[0.04em] text-bg transition-transform duration-300 hover:-translate-y-0.5"
                          >
                            Live demo <span aria-hidden>↗</span>
                          </a>
                        </Magnetic>
                      )}
                      {p.links?.github && (
                        <Magnetic>
                          <a
                            href={p.links.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-fg px-5 py-3 font-display text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 hover:bg-fg hover:text-bg"
                          >
                            <GitHubIcon /> GitHub <span aria-hidden>↗</span>
                          </a>
                        </Magnetic>
                      )}
                      {!p.links?.live && !p.links?.github && (
                        <span className="text-[15px] text-muted">
                          Code coming soon.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* prev / next */}
                <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate((index - 1 + N) % N)}
                    className={`${label} text-muted transition-colors hover:text-fg`}
                  >
                    ← {projects[(index - 1 + N) % N].title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate((index + 1) % N)}
                    className={`${label} text-right text-muted transition-colors hover:text-fg`}
                  >
                    {projects[(index + 1) % N].title} →
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Real screenshots in a browser frame: crossfade between them with the
 * arrows or the thumbnails, each with a one-line caption.
 * Falls back to the illustrated cover when a project has no screenshots.
 */
function Showcase({ project: p }: { project: Project }) {
  const shots = p.shots ?? [];
  const [i, setI] = useState(0);
  const many = shots.length > 1;
  const go = (d: number) => setI((v) => (v + d + shots.length) % shots.length);

  if (!shots.length) {
    return (
      <div className="overflow-hidden rounded-xl border border-line" style={{ background: p.tone.bg }}>
        <ProjectCover kind={p.cover} className="relative aspect-[16/7]" />
      </div>
    );
  }

  const shot = shots[i];
  const bar =
    shot.bar ?? p.links?.live?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? p.title;

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-line" style={{ background: p.tone.bg }}>
        <div className="p-3 md:p-6">
          <div className="overflow-hidden rounded-lg shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
            <div className="flex items-center gap-1.5 bg-[#1f2124] px-3 py-2">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 truncate rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
                {bar}
              </span>
              {many && (
                <span className="ml-auto hidden whitespace-nowrap pl-2 font-display text-[10px] font-semibold tabular-nums tracking-[0.08em] text-white/50 sm:block">
                  {pad(i + 1)} / {pad(shots.length)}
                </span>
              )}
            </div>

            <div
              className="group/shot relative overflow-hidden bg-[#1f2124]"
              style={{ aspectRatio: p.shotAspect ?? "16 / 10" }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={shot.src}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 960px"
                    className="object-cover object-top"
                  />
                </motion.div>
              </AnimatePresence>

              {many && (
                <>
                  <ShotArrow side="left" onClick={() => go(-1)} />
                  <ShotArrow side="right" onClick={() => go(1)} />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* caption + thumbnails */}
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={shot.src}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="text-[14px] leading-snug text-muted md:max-w-[55%]"
          >
            {shot.caption}
          </motion.p>
        </AnimatePresence>

        {many && (
          <div className="flex gap-2" role="tablist" aria-label="Screenshots">
            {shots.map((s, k) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-label={`Screenshot ${k + 1}: ${s.caption}`}
                onClick={() => setI(k)}
                className={`relative aspect-[16/10] w-16 overflow-hidden rounded-md border transition-all duration-300 md:w-20 ${
                  k === i ? "border-fg opacity-100" : "border-line opacity-50 hover:opacity-90"
                }`}
              >
                <Image src={s.src} alt="" fill sizes="80px" className="object-cover object-top" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ShotArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous screenshot" : "Next screenshot"}
      className={`absolute top-1/2 grid size-8 -translate-y-1/2 md:size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-all duration-300 hover:bg-black/80 md:opacity-0 md:group-hover/shot:opacity-100 md:focus-visible:opacity-100 ${
        side === "left" ? "left-2 md:left-3" : "right-2 md:right-3"
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={side === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}
