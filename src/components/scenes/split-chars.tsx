import type { CSSProperties } from "react";

/** Letters rise from behind a mask. Pure CSS (`.scene-char`), no JS. */
export function SplitChars({ text, offset = 0 }: { text: string; offset?: number }) {
  let n = offset;
  return (
    <>
      {text.split(" ").map((word, wi) => (
        <span key={wi} aria-hidden className="mr-[0.25em] inline-block overflow-hidden align-bottom whitespace-nowrap">
          {[...word].map((ch, ci) => (
            <span key={ci} className="scene-char" style={{ "--i": n++ } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}
