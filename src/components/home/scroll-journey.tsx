"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** 3×3 world. Scroll flies the camera in a spiral: → → ↓ ↓ ← ← ↑ → and ends in the centre. */
const STATIONS = [
  { col: 0, row: 0, no: "01", title: "Boshlanish", text: "Scroll qiling — endi faqat pastga emas. Kamera har tomonga uchadi.", tags: ["Scroll", "Kamera", "Yo'l"] },
  { col: 1, row: 0, no: "02", title: "Frontend", text: "Tez, silliq va esda qoladigan interfeyslar.", tags: ["React", "Next.js", "Tailwind", "TypeScript"] },
  { col: 2, row: 0, no: "03", title: "Backend", text: "Ishonchli API, ma'lumotlar bazasi va real-time.", tags: ["Node.js", "MongoDB", "Redis", "Socket.io"] },
  { col: 2, row: 1, no: "04", title: "Telegram botlar", text: "Sotuv, to'lov va avtomatlashtirish — bitta bot ichida.", tags: ["Bot API", "Payments", "Admin panel"] },
  { col: 2, row: 2, no: "05", title: "3D & Animatsiya", text: "WebGL sahnalar va scroll-driven harakat.", tags: ["Three.js", "GSAP", "R3F"] },
  { col: 1, row: 2, no: "06", title: "DevOps", text: "Konteyner, CI/CD va tezkor deploy.", tags: ["Docker", "Vercel", "CI/CD"] },
  { col: 0, row: 2, no: "07", title: "Loyihalar", text: "50+ yetkazilgan loyiha — har biri real natija bilan.", tags: ["50+ loyiha", "5+ yil", "10k+ user"] },
  { col: 0, row: 1, no: "08", title: "Hamkorlik", text: "Masofadan, dunyo bo'ylab, aniq muddat bilan.", tags: ["Remote", "Agile", "Aniq muddat"] },
  { col: 1, row: 1, no: "∞", title: "Markazga yetdingiz", text: "Hamma yo'l shu yerga olib keldi. Keling, loyihangizni boshlaymiz.", tags: [] },
];

const ARROW = ["→", "→", "↓", "↓", "←", "←", "↑", "→", ""];
const MOVE = 1.0;
const HOLD = 0.6;
const STEP = MOVE + HOLD;

export function ScrollJourney() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.dataset.pinned = "true";
      const world = root.querySelector<HTMLElement>(".jr-world")!;
      const zoom = root.querySelector<HTMLElement>(".jr-zoom")!;
      const panels = gsap.utils.toArray<HTMLElement>(".jr-panel", root);
      const segs = gsap.utils.toArray<SVGPathElement>(".jr-seg", root);
      const cells = gsap.utils.toArray<HTMLElement>(".jr-cell", root);
      const hud = root.querySelector<HTMLElement>(".jr-hud");

      panels.forEach((p, i) => gsap.set(p, { left: `${STATIONS[i].col * 100}vw`, top: `${STATIONS[i].row * 100}vh` }));
      gsap.set(segs, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(panels.slice(1), { opacity: 0.35 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + (STATIONS.length - 1) * 85 + "%",
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const t = tl.time();
          const idx = t < HOLD + MOVE / 2 ? 0 : Math.min(STATIONS.length - 1, Math.floor((t - HOLD - MOVE / 2) / STEP) + 1);
          cells.forEach((c, i) => {
            c.dataset.active = String(STATIONS[idx].row * 3 + STATIONS[idx].col === i);
          });
          if (hud) hud.textContent = `x:${STATIONS[idx].col}  y:${STATIONS[idx].row}  ·  ${STATIONS[idx].no}/08`;
        },
      });

      tl.to({}, { duration: HOLD });
      STATIONS.slice(1).forEach((s, i) => {
        const at = HOLD + i * STEP;
        tl.to(world, { x: () => -s.col * window.innerWidth, y: () => -s.row * window.innerHeight, duration: MOVE, ease: "power2.inOut" }, at);
        // cinematic zoom-out while flying, then settle
        tl.to(zoom, { scale: 0.82, duration: MOVE / 2, ease: "power1.out" }, at);
        tl.to(zoom, { scale: 1, duration: MOVE / 2, ease: "power1.in" }, at + MOVE / 2);
        tl.to(segs[i], { strokeDashoffset: 0, duration: MOVE, ease: "power2.inOut" }, at);
        tl.to(panels[i], { opacity: 0.35, duration: MOVE / 2 }, at);
        tl.to(panels[i + 1], { opacity: 1, duration: MOVE / 2 }, at + MOVE / 2);
        tl.to({}, { duration: HOLD }, at + MOVE);
      });

      return () => {
        delete root.dataset.pinned;
      };
    });

    return () => mm.revert();
  }, []);

  const C = (n: number) => n * 100 + 50;
  const pts = STATIONS.map((s) => ({ x: C(s.col), y: C(s.row) }));

  return (
    <section
      ref={rootRef}
      id="journey"
      aria-label="Har tomonga scroll sahnasi"
      className="group relative overflow-hidden bg-black px-6 py-24 data-[pinned=true]:h-screen data-[pinned=true]:p-0"
    >
      <div className="jr-zoom group-data-[pinned=true]:absolute group-data-[pinned=true]:inset-0">
        <div className="jr-world flex flex-col gap-6 group-data-[pinned=true]:absolute group-data-[pinned=true]:top-0 group-data-[pinned=true]:left-0 group-data-[pinned=true]:block group-data-[pinned=true]:h-[300vh] group-data-[pinned=true]:w-[300vw] group-data-[pinned=true]:will-change-transform">
          {/* dotted world + route */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden group-data-[pinned=true]:block"
            style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)", backgroundSize: "48px 48px" }}
          />
          <svg aria-hidden viewBox="0 0 300 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full group-data-[pinned=true]:block">
            {pts.slice(1).map((p, i) => (
              <path
                key={i}
                className="jr-seg"
                pathLength={1}
                d={`M${pts[i].x} ${pts[i].y} L${p.x} ${p.y}`}
                fill="none"
                stroke="#d97757"
                strokeWidth={2.5}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {STATIONS.map((s, i) => (
            <article
              key={s.no}
              className="jr-panel flex items-center group-data-[pinned=true]:absolute group-data-[pinned=true]:h-screen group-data-[pinned=true]:w-screen group-data-[pinned=true]:justify-center"
            >
              <div className="premium-card relative w-full max-w-xl rounded-3xl bg-[#0a0908]/90 backdrop-blur-md p-8 md:p-12">
                <div aria-hidden className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#d97757]/15 blur-3xl" />
                <p className="font-mono text-sm tracking-[0.3em] text-[#d97757]">{s.no}</p>
                <h2 className="font-display mt-4 text-4xl leading-tight font-bold text-[#f5f0e8] md:text-6xl">{s.title}</h2>
                <p className="mt-5 text-base leading-7 text-white/60 md:text-lg">{s.text}</p>
                {s.tags.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <span key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {ARROW[i] ? (
                  <p className="mt-8 hidden font-mono text-sm text-white/40 group-data-[pinned=true]:block">
                    Davom eting <span className="ml-2 text-2xl text-[#d97757]">{ARROW[i]}</span>
                  </p>
                ) : (
                  <Link href="#contact" className="interactive mt-8 inline-flex rounded-full bg-[#d97757] px-7 py-3 text-sm font-semibold text-black shadow-[0_0_40px_rgba(217,119,87,0.4)]">
                    Loyihani boshlash →
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* HUD: minimap + coordinates */}
      <div aria-hidden className="pointer-events-none absolute left-6 bottom-6 z-10 hidden flex-col items-start gap-3 group-data-[pinned=true]:flex">
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/60 p-2.5 backdrop-blur">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} data-active={i === 0} className="jr-cell h-3 w-3 rounded-sm bg-white/15 transition-all data-[active=true]:scale-125 data-[active=true]:bg-[#d97757] data-[active=true]:shadow-[0_0_12px_#d97757]" />
          ))}
        </div>
        <span className="jr-hud font-mono text-xs text-white/50">x:0  y:0  ·  01/08</span>
      </div>
    </section>
  );
}
