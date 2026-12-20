"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skills } from "@/data/skills";

gsap.registerPlugin(ScrollTrigger);

export function SkillsTrack() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.dataset.pinned = "true";
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>(".skill-fill", root).forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest(".skill-card"),
              containerAnimation: tween,
              start: "left 85%",
              end: "left 45%",
              scrub: true,
            },
          }
        );
      });

      return () => {
        delete root.dataset.pinned;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="skills-track"
      aria-label="Texnologiyalar"
      className="group relative overflow-hidden bg-[#0a0908] py-20 data-[pinned=true]:flex data-[pinned=true]:h-screen data-[pinned=true]:flex-col data-[pinned=true]:justify-center data-[pinned=true]:py-0"
    >
      <div className="mx-auto mb-10 w-full max-w-7xl px-6">
        <p className="font-mono text-sm tracking-[0.3em] text-[#d97757] uppercase">Tech arsenal</p>
        <h2 className="font-display mt-3 text-4xl font-bold text-[#f5f0e8] md:text-6xl">
          Asboblarim <span className="text-white/30">→</span>
        </h2>
      </div>

      <div className="overflow-x-auto px-6 pb-4 [scrollbar-width:none] group-data-[pinned=true]:overflow-visible group-data-[pinned=true]:px-0 group-data-[pinned=true]:pb-0 snap-x snap-mandatory group-data-[pinned=true]:snap-none [&::-webkit-scrollbar]:hidden">
        <div ref={trackRef} className="flex w-max gap-5 group-data-[pinned=true]:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] group-data-[pinned=true]:pr-24">
          {skills.map((s, i) => (
            <article
              key={s.name}
              className="skill-card premium-card relative w-[280px] shrink-0 snap-start overflow-hidden rounded-3xl p-7 md:w-[340px] md:p-8"
            >
              <div
                aria-hidden
                className="absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-25 blur-3xl"
                style={{ background: s.color }}
              />
              <p className="font-mono text-xs text-white/40">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-display mt-6 text-3xl font-bold text-[#f5f0e8]">{s.name}</h3>
              <p className="mt-3 min-h-[3.5rem] text-sm leading-6 text-white/55">{s.description}</p>
              <div className="mt-8 flex items-center justify-between text-xs text-white/50">
                <span>{s.years} yil</span>
                <span>{s.projects}+ loyiha</span>
                <span className="font-mono text-[#d97757]">{s.proficiency}%</span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="skill-fill h-full origin-left rounded-full"
                  style={{ width: `${s.proficiency}%`, background: `linear-gradient(90deg, #d97757, ${s.color})` }}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
