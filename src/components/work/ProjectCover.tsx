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
