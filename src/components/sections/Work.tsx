"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { projects, type Project } from "@/content/projects";
import { ProjectCover } from "@/components/work/ProjectCover";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { Magnetic } from "@/components/motion/Magnetic";
import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";

const EASE = [0.22, 1, 0.36, 1] as const;
const N = projects.length;

const label =
  "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";
const pad = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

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
            agents and automation.
          </p>
        </FadeUp>
      </div>

      <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, index) => {
          const shot = project.shots?.[0];
          return (
            <article key={project.slug} className="project-card relative flex min-w-0 flex-col">
              <div
                aria-hidden="true"
                className="project-thumbnail relative aspect-video overflow-hidden rounded-xl border border-line"
                style={{ backgroundColor: project.tone.bg }}
              >
                {shot ? (
                  <Image
                    src={shot.src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <ProjectCover kind={project.cover} className="absolute inset-0" />
                )}
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight">
                {project.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{project.hook}</p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                <span className="text-sm font-medium">By Tushar</span>
                <button
                  type="button"
                  aria-label={`Open Project: ${project.title}`}
                  aria-haspopup="dialog"
                  onClick={() => setOpen(index)}
                  className="min-h-11 rounded-full border border-line px-4 text-sm font-semibold after:absolute after:inset-0 hover:border-fg focus-visible:outline-2"
                >
                  Open Project <span aria-hidden="true">↗</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ProjectDetail index={open} onClose={close} onNavigate={setOpen} />
    </section>
  );
}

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
