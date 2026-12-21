import type { CSSProperties } from "react";

/** 404 page — the digits are drawn with a stroke, then glitch every few seconds. */
export function Glitch404() {
  const stroke = { fill: "none", stroke: "url(#g404)", strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };
  const s = (n: number) => ({ "--i": n }) as CSSProperties;
  return (
    <h1 aria-label="404" className="mb-2">
      <svg aria-hidden viewBox="-6 -6 212 112" className="scene-glitch mx-auto h-24 w-auto overflow-visible md:h-28">
        <defs>
          <linearGradient id="g404" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ffaa00" />
          </linearGradient>
        </defs>
        <path d="M42 4 L6 66 H62 M42 4 V96" {...stroke} className="scene-draw" style={s(0)} />
        <ellipse cx="100" cy="50" rx="27" ry="46" {...stroke} className="scene-draw" style={s(2)} />
        <path d="M178 4 L142 66 H198 M178 4 V96" {...stroke} className="scene-draw" style={s(4)} />
      </svg>
    </h1>
  );
}
