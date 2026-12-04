import { FadeUp } from "@/components/motion/FadeUp";
import { LineReveal } from "@/components/motion/LineReveal";

const label = "font-display text-[13px] font-semibold uppercase tracking-[0.04em]";

export function Intro() {
  return (
    <section aria-label="Intro" className="px-5 py-24 md:px-10 md:py-36">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-6">
          <FadeUp trigger="view" className={`${label} mb-5 text-muted`}>
            Intro
          </FadeUp>
          <LineReveal
            as="h2"
            trigger="view"
            ariaLabel="I turn ideas into solutions that make a difference."
            className="font-display text-[clamp(2.6rem,5.6vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]"
            lines={[
              "I turn ideas",
              "into solutions",
              "that make a",
              <span key="l4">
                difference<span className="text-accent">.</span>
              </span>,
            ]}
          />
        </div>

        <FadeUp
          trigger="view"
          delay={0.25}
          className="md:col-span-5 md:col-start-8 md:pt-12"
        >
          <p className="text-lg leading-[1.55] md:text-xl">
            I&apos;m Tushar, a Computer Science graduate specializing in AI &amp; ML.
          </p>
          <p className="mt-6 text-[15px] leading-[1.7] text-muted md:text-base">
            I enjoy building software, exploring emerging technologies, and solving
            real-world problems through thoughtful engineering. I&apos;m always curious,
            always learning, and excited to turn challenging ideas into something
            meaningful.
          </p>
        </FadeUp>
      </div>

      <FadeUp trigger="view" className="mt-20 md:mt-28">
        <div className="h-px w-full bg-line" />
        <div className={`${label} mt-4 flex justify-between text-muted`}>
          <span>(Tushar Girdhar)</span>
          <span>(AI &amp; ML)</span>
        </div>
      </FadeUp>
    </section>
  );
}
