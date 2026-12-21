/** /cart — the cart icon is drawn stroke by stroke. */
export function CartDrawIcon() {
  const common = { fill: "none", stroke: "#d97757", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-11 w-11 drop-shadow-[0_0_10px_rgba(217,119,87,0.5)]">
      <circle cx="8" cy="21" r="1" {...common} className="scene-draw" style={{ ["--i" as string]: 2 }} />
      <circle cx="19" cy="21" r="1" {...common} className="scene-draw" style={{ ["--i" as string]: 3 }} />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" {...common} className="scene-draw" />
    </svg>
  );
}
