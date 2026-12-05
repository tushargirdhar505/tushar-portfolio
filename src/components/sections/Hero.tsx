import { FadeUp } from "@/components/motion/FadeUp";
import { HeroName } from "./HeroName";
import { HeroDome } from "@/components/motion/HeroDome";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NAV } from "@/content/nav";


const label =
  "font-display text-[13px] font-medium uppercase tracking-[0.02em] md:text-sm";

export function Hero() {
  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-dvh flex-col overflow-hidden pt-6 pb-10 md:pt-9"
    >
      {/* dotted half-sphere rising from the bottom; reacts to the cursor */}
      <FadeUp
        delay={0.6}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] opacity-60 md:h-[64%] md:opacity-100"
      >
        <HeroDome className="size-full" />
      </FadeUp>

      {/* Top bar */}
      <FadeUp
        delay={0.05}
        className="relative grid grid-cols-2 items-start gap-6 px-5 md:grid-cols-3 md:px-10"
      >
        <a
          href="#home"
          className="font-display text-[clamp(1rem,1.6vw,1.6rem)] uppercase leading-none tracking-[-0.02em] [font-stretch:115%]"
        >
          <span className="font-semibold">Tushar</span>
          <span className="font-light">Girdhar</span>
        </a>

        <p className={`${label} hidden justify-self-center md:block`}>
          AI &amp; ML Engineer
        </p>

        <div className="flex flex-col items-end gap-4 justify-self-end md:flex-row md:items-start md:gap-8">
          <ThemeToggle className="md:-mt-1" />
          <nav aria-label="Primary">
            <ul className="flex flex-col items-end gap-0.5">
              {NAV.map((item, i) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={i === 0 ? "location" : undefined}
                    className={`${label} group relative inline-flex items-start leading-tight`}
                  >
                    <span className="relative">
                      {item.label}
                      {/* strike line: drawn on hover, permanent on the current section */}
                      <span
                        aria-hidden
                        className="absolute left-[-6%] top-1/2 h-[1.5px] w-[112%] origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-x-100 group-aria-[current]:scale-x-100"
                      />
                    </span>
                    <sup className="ml-0.5 mt-0.5 text-[9px] font-normal tabular-nums text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </sup>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </FadeUp>

      {/* Centred cycling headline */}
      <div className="relative flex flex-1 items-center justify-center py-16">
        <HeroName />
      </div>

      {/* Bottom row */}
      <FadeUp
        delay={1.2}
        className={`${label} relative flex items-end justify-between px-5 text-muted md:px-10`}
      >
        <p className="flex items-start gap-2 text-fg">
          <span className="relative mt-[0.3em] flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          <span>
            Open to new opportunities
            <br />& collaborations
          </span>
        </p>
        <span className="flex items-center gap-3">
          Scroll
          <span className="relative block h-8 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-fg animate-[scroll-cue_1.8s_var(--ease-out)_infinite]" />
          </span>
        </span>
      </FadeUp>
    </section>
  );
}
