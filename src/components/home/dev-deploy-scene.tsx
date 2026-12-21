"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CODE: { t: string; c?: string }[] = [
  { t: "const idea = await client.talk();", c: "text-[#f5f0e8]" },
  { t: "const design = craft(idea, { taste: \"premium\" });", c: "text-[#f5f0e8]" },
  { t: "const app = build(design, [\"Next.js\", \"Node\", \"Telegram\"]);", c: "text-[#f5f0e8]" },
  { t: "app.test(); // hammasi yashil ✓", c: "text-white/40" },
  { t: "await deploy(app, \"production\");", c: "text-[#d97757]" },
];

const LOG = [
  "$ git push origin main",
  "› Compiling… 128 modules",
  "› Optimizing assets",
  "› Running checks",
];

export function DevDeployScene() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.dataset.pinned = "true";
      const lines = gsap.utils.toArray<HTMLElement>(".dd-code", root);
      const log = gsap.utils.toArray<HTMLElement>(".dd-log", root);
      const bar = root.querySelector<HTMLElement>(".dd-bar");
      const pct = root.querySelector<HTMLElement>(".dd-pct");
      const live = root.querySelector<HTMLElement>(".dd-live");
      const glow = root.querySelector<HTMLElement>(".dd-glow");
      const caret = root.querySelector<HTMLElement>(".dd-caret");

      gsap.set(lines, { clipPath: "inset(0 100% 0 0)" });
      gsap.set(log, { autoAlpha: 0, x: -12 });
      gsap.set(live, { autoAlpha: 0, scale: 0.6 });
      gsap.set(bar, { scaleX: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "+=220%", pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
      });

      lines.forEach((l, i) => {
        tl.to(l, { clipPath: "inset(0 0% 0 0)", ease: "steps(34)", duration: 0.6 }, i * 0.6);
      });
      if (caret) tl.to(caret, { autoAlpha: 0, duration: 0.2 }, lines.length * 0.6);

      const t0 = lines.length * 0.6 + 0.2;
      log.forEach((l, i) => tl.to(l, { autoAlpha: 1, x: 0, duration: 0.3 }, t0 + i * 0.35));
      const counter = { v: 0 };
      tl.to(
        counter,
        {
          v: 100,
          duration: 1.6,
          onUpdate: () => {
            if (pct) pct.textContent = `${Math.round(counter.v)}%`;
          },
        },
        t0 + 0.4
      );
      if (bar) tl.to(bar, { scaleX: 1, duration: 1.6 }, t0 + 0.4);

      const t1 = t0 + 2.1;
      if (live) tl.to(live, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, t1);
      if (glow) tl.fromTo(glow, { opacity: 0.15 }, { opacity: 1, duration: 0.6 }, t1);
      tl.to({}, { duration: 0.6 });

      return () => {
        delete root.dataset.pinned;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="deploy"
      aria-label="Deploy sahnasi"
      className="group relative overflow-hidden bg-black px-6 py-24 data-[pinned=true]:flex data-[pinned=true]:h-screen data-[pinned=true]:items-center data-[pinned=true]:py-0"
    >
      <div
        aria-hidden
        className="dd-glow pointer-events-none absolute top-1/2 left-1/2 h-[70vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,119,87,0.22),transparent_65%)] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl">
        <p className="font-mono text-sm tracking-[0.3em] text-[#d97757] uppercase">Ish jarayoni</p>
        <h2 className="font-display mt-3 mb-10 text-4xl font-bold text-[#f5f0e8] md:text-6xl">
          G&apos;oyadan <span className="text-[#d97757]">production</span>gacha.
        </h2>

        <div className="grid gap-5 md:grid-cols-[1.25fr_1fr]">
          {/* editor */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0c0b] shadow-[0_0_60px_rgba(217,119,87,0.12)]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 font-mono text-xs text-white/40">project.ts</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-8 md:text-sm">
              {CODE.map((l, i) => (
                <div key={i} className="flex gap-4">
                  <span className="w-4 text-right text-white/25 select-none">{i + 1}</span>
                  <code className={`dd-code ${l.c ?? ""}`}>{l.t}</code>
                </div>
              ))}
              <span className="dd-caret ml-8 inline-block h-4 w-2 animate-pulse bg-[#d97757] align-middle" />
            </pre>
          </div>

          {/* terminal */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0c0b]">
            <div className="border-b border-white/10 px-4 py-3 font-mono text-xs text-white/40">terminal</div>
            <div className="flex flex-1 flex-col gap-2 p-5 font-mono text-[13px] md:text-sm">
              {LOG.map((l) => (
                <p key={l} className="dd-log text-white/60">
                  {l}
                </p>
              ))}
              <div className="mt-3">
                <div className="mb-2 flex justify-between text-xs text-white/40">
                  <span>build</span>
                  <span className="dd-pct text-[#d97757]">100%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="dd-bar h-full origin-left rounded-full bg-gradient-to-r from-[#d97757] to-[#f0a98d]" />
                </div>
              </div>
              <div className="dd-live mt-auto inline-flex w-fit items-center gap-2 rounded-full border border-[#28c840]/40 bg-[#28c840]/10 px-4 py-2 text-[#5be07a]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#28c840]" /> ✓ Live — production
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-xl text-white/50">
          Sizning loyihangiz ham shu yo&apos;ldan o&apos;tadi: gaplashamiz, dizayn qilamiz, yozamiz va ishga tushiramiz.
        </p>
      </div>
    </section>
  );
}
