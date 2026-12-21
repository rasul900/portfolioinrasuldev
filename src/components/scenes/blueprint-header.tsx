import type { CSSProperties } from "react";
import { CountUp } from "@/components/scenes/count-up";
import { SplitChars } from "@/components/scenes/split-chars";

const d = (n: number) => ({ "--d": `${n}ms` }) as CSSProperties;
const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** /projects — blueprint: corner brackets and a ruler draw themselves, title rises, counter runs. */
export function BlueprintHeader({ total }: { total: number }) {
  return (
    <header className="relative mt-12 max-w-3xl px-2 py-6">
      <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        {["M0 24 V0 H24", "M376 0 H400 V24", "M400 176 V200 H376", "M24 200 H0 V176"].map((p, k) => (
          <path key={k} d={p} pathLength={1} className="scene-draw" style={i(k)} fill="none" stroke="#d97757" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        ))}
        <path d="M40 -12 H360 M40 -18 V-6 M360 -18 V-6 M200 -16 V-8" pathLength={1} className="scene-draw" style={i(4)} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="text-glow scene-fade font-mono text-xs tracking-[0.3em] uppercase" style={d(100)}>
        Portfolio / <CountUp value={total} /> projects
      </p>
      <h1 aria-label="Barcha loyihalar" className="font-display mt-4 text-5xl font-bold tracking-tight md:text-7xl">
        <SplitChars text="Barcha loyihalar" />
      </h1>
      <p className="text-slate scene-fade mt-6 max-w-2xl text-lg leading-8" style={d(900)}>
        Har bir loyiha real biznes muammosini yechish uchun yaratilgan. Kartani bosing — narxi, kampaniyasi va case study tafsilotlari ochiladi.
      </p>
    </header>
  );
}
