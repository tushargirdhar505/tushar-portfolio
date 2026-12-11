import type { Project } from "@/content/projects";

/**
 * Illustrated artwork for each project — hints at what it does.
 * Fixed colours: they're artwork. The caller sets positioning via className.
 * Text inside is decorative (aria-hidden by the caller).
 */
export function ProjectCover({
  kind,
  className = "",
  style,
}: {
  kind: Project["cover"];
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`overflow-hidden ${className}`} style={style}>
      {kind === "detector" && <Detector />}
      {kind === "messaging" && <Messaging />}
      {kind === "tracker" && <Tracker />}
      {kind === "overnight" && <Overnight />}
      {kind === "clientbean" && <ClientBean />}
    </div>
  );
}

const label =
  "font-display text-[9px] font-semibold uppercase tracking-[0.14em]";

/** Profile card being scanned; one flagged as a bot */
function Detector() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#1b1d3a]">
      {/* scan grid */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(#c9ccff 1px, transparent 1px), linear-gradient(90deg, #c9ccff 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative w-[62%] max-w-[220px]">
        {/* ghost card behind */}
        <div className="absolute inset-0 translate-x-3 -translate-y-3 rotate-3 rounded-xl border border-[#c9ccff]/25" />
        <div className="relative rounded-xl bg-[#262a52] p-3.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-2.5">
            <div className="size-8 shrink-0 rounded-full bg-[#c9ccff]/25" />
            <div className="flex-1 space-y-1.5">
              <div className="h-1.5 w-3/4 rounded-full bg-[#c9ccff]/60" />
              <div className="h-1.5 w-1/2 rounded-full bg-[#c9ccff]/25" />
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1 w-full rounded-full bg-[#c9ccff]/15" />
            <div className="h-1 w-5/6 rounded-full bg-[#c9ccff]/15" />
          </div>
          {/* activity sparkline */}
          <svg viewBox="0 0 100 24" className="mt-3 h-6 w-full">
            <path
              d="M0 18 L10 18 L14 4 L18 18 L30 18 L34 4 L38 18 L50 18 L54 4 L58 18 L70 18 L74 4 L78 18 L100 18"
              fill="none"
              stroke="#ff8a5c"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <div className={`${label} mt-2 flex items-center gap-1.5 text-[#ff8a5c]`}>
            <span className="size-1.5 rounded-full bg-[#ff8a5c]" />
            Bot-like pattern
          </div>
        </div>
        {/* scan line */}
        <div className="absolute -inset-x-3 top-1/2 h-px bg-[#c9ccff] shadow-[0_0_12px_2px_rgba(201,204,255,0.6)]" />
      </div>
      <span className={`${label} absolute left-4 top-3.5 text-[#c9ccff]/60`}>
        CNN × LSTM
      </span>
    </div>
  );
}

/** Guest ⇄ AI chat bubbles */
function Messaging() {
  return (
    <div className="absolute inset-0 bg-[#ece3d3]">
      <span className={`${label} absolute left-4 top-3.5 text-[#3a2f25]/60`}>
        Guest · Live
      </span>
      <div className="absolute inset-x-4 bottom-5 top-10 flex flex-col justify-center gap-2 text-[11px] leading-snug">
        <div className="max-w-[78%] self-start rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-[#3a2f25] shadow-sm">
          Hi! Could we get a late check-out tomorrow?
        </div>
        <div className="max-w-[80%] self-end rounded-2xl rounded-br-sm bg-[#3a2f25] px-3 py-2 text-[#ece3d3]">
          Of course — I&apos;ve passed it to the team and will confirm shortly.
        </div>
        <div className={`${label} flex items-center gap-1.5 self-end pr-1 text-[#3a2f25]/60`}>
          <span className="size-1.5 rounded-full bg-[#e5281e]" /> AI drafted
        </div>
      </div>
    </div>
  );
}

/** Price line chart with a stock badge */
function Tracker() {
  return (
    <div className="absolute inset-0 bg-[#16261d]">
      <span className={`${label} absolute left-4 top-3.5 text-[#c8f169]/70`}>
        Every 2 hours
      </span>
      <svg
        viewBox="0 0 320 220"
        className="absolute inset-x-0 bottom-0 h-[70%] w-full"
        preserveAspectRatio="none"
      >
        {[50, 100, 150].map((y) => (
          <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="#c8f169" strokeOpacity="0.08" />
        ))}
        <path
          d="M0 150 L30 140 L55 158 L85 120 L110 128 L140 96 L165 110 L195 82 L220 98 L250 64 L280 76 L320 52 L320 220 L0 220 Z"
          fill="#c8f169"
          fillOpacity="0.1"
        />
        <path
          d="M0 150 L30 140 L55 158 L85 120 L110 128 L140 96 L165 110 L195 82 L220 98 L250 64 L280 76 L320 52"
          fill="none"
          stroke="#c8f169"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute right-4 top-3 rounded-full bg-[#c8f169] px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-wide text-[#16261d]">
        In stock
      </div>
    </div>
  );
}

const headline =
  "font-display text-[clamp(1.05rem,calc(var(--card-h,320px)*0.058),1.6rem)] font-black uppercase leading-[0.92] tracking-[-0.03em] [font-stretch:110%]";

/** Tagline on top; a closed MacBook still awake, with an approval waiting */
function Overnight() {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#e6e3dd] p-4 text-[#161616]">
      <div className="pointer-events-none absolute left-1/2 top-[62%] size-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60 blur-2xl" />
      {/* moon */}
      <svg viewBox="0 0 24 24" className="absolute right-4 top-4 size-4 text-[#161616]/50" fill="currentColor">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>

      <p className={`${headline} relative pr-6`}>
        Lid closed.
        <br />
        <span className="text-[#161616]/45">Agents still working.</span>
      </p>

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-end gap-3">
        {/* approval card */}
        <div className="w-[82%] rounded-lg bg-[#161616] p-2.5 text-[10px] leading-snug text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-1.5 font-semibold">
            <span className="size-1.5 shrink-0 rounded-full bg-[#28c840]" />
            <span className="truncate">api-server · Bash</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-center text-[9px] font-semibold">
            <span className="rounded bg-white/15 py-1">✓ Allow</span>
            <span className="rounded bg-white/5 py-1 text-white/60">✕ Deny</span>
          </div>
        </div>

        {/* closed laptop */}
        <div className="w-[86%]">
          <div className="mx-auto h-2 w-[86%] rounded-t-md bg-gradient-to-b from-[#d4d1cb] to-[#bdb9b2]" />
          <div className="h-1.5 rounded-b-lg bg-[#a9a59e] shadow-[0_14px_24px_-10px_rgba(0,0,0,0.45)]" />
          <div className={`${label} mt-2 flex items-center justify-center gap-1.5 text-[#161616]/55`}>
            <span className="size-1.5 animate-pulse rounded-full bg-[#28c840]" /> Agent working
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tagline on top; one terminal line in, scored leads out */
function ClientBean() {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#10231c] p-4 text-[#f4f1ea]">
      {/* sprout */}
      <svg viewBox="0 0 40 60" className="absolute right-3 top-3 h-8 w-6" fill="none">
        <path d="M20 58 C20 40 22 28 20 14" stroke="#6fd39d" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 26 C10 26 6 18 6 12 C14 12 20 18 20 26Z" fill="#6fd39d" />
        <path d="M20 18 C30 18 34 10 34 4 C26 4 20 10 20 18Z" fill="#9be5bb" />
      </svg>

      <p className={`${headline} relative pr-6`}>
        Plant one line.
        <br />
        Grow <span className="text-[#f2b21b]">clients.</span>
      </p>

      <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-2">
        <div className="truncate rounded-md border border-[#6fd39d]/20 bg-[#0b1914] px-2.5 py-1.5 font-mono text-[9.5px] text-[#cfe9dc]/80">
          <span className="text-[#f2b21b]">$</span> bean hunt &quot;Lisbon bakeries&quot;
        </div>
        <div className="space-y-1">
          {[
            ["87", "Padaria do Cais"],
            ["81", "Forno da Graça"],
            ["74", "Doce Alvorada"],
          ].map(([score, name], k) => (
            <div
              key={name}
              className="flex items-center gap-2 rounded-md bg-[#f4f1ea] px-2 py-1 text-[10px] font-semibold text-[#10231c]"
              style={{ opacity: 1 - k * 0.22 }}
            >
              <span className="grid h-5 w-6 place-items-center rounded bg-[#10231c] font-mono text-[9px] text-[#f2b21b]">
                {score}
              </span>
              <span className="truncate">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
