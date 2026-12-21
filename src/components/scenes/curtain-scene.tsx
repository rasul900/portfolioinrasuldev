import type { CSSProperties } from "react";

/** /projects/[slug] — five curtain strips lift to reveal the case study. CSS only, so it can never get stuck. */
export function CurtainScene() {
  return (
    <div aria-hidden className="scene-curtain">
      {[2, 1, 0, 1, 2].map((n, k) => (
        <span key={k} style={{ "--i": n } as CSSProperties} />
      ))}
    </div>
  );
}
