"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";

const LIST = projects.slice(0, 8);

export function ProjectIndex() {
  const previewRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const enabledRef = useRef(false);

  useEffect(() => {
    const el = previewRef.current;
    enabledRef.current =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || !enabledRef.current) return;
    gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.8 });
    const moveX = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const moveY = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const rot = gsap.quickTo(el, "rotation", {
      duration: 0.6,
      ease: "power3.out",
    });
    let lastX = 0;
    const onMove = (e: MouseEvent) => {
      moveX(e.clientX + 40);
      moveY(e.clientY);
      rot(Math.max(-8, Math.min(8, (e.clientX - lastX) * 0.4)));
      lastX = e.clientX;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const show = (i: number) => {
    setActive(i);
    if (previewRef.current && enabledRef.current)
      gsap.to(previewRef.current, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
  };
  const hide = () => {
    if (previewRef.current && enabledRef.current)
      gsap.to(previewRef.current, {
        autoAlpha: 0,
        scale: 0.8,
        duration: 0.25,
        overwrite: "auto",
      });
  };

  return (
    <section
      id="project-index"
      aria-label="Loyihalar ro'yxati"
      className="relative bg-[#0a0908] px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-sm tracking-[0.3em] text-[#d97757] uppercase">
          Index
        </p>
        <h2 className="font-display mt-3 mb-12 text-4xl font-bold text-[#f5f0e8] md:text-6xl">
          Barcha ishlar
        </h2>

        <ul onMouseLeave={hide} className="border-t border-white/10">
          {LIST.map((p, i) => (
            <li key={p.slug} className="border-b border-white/10">
              <Link
                href={`/projects/${p.slug}`}
                onMouseEnter={() => show(i)}
                onFocus={() => show(i)}
                onBlur={hide}
                className="group flex items-center justify-between gap-6 py-6 transition-all duration-300 hover:px-4 hover:text-[#d97757] focus-visible:px-4 focus-visible:text-[#d97757] md:py-8"
              >
                <span className="font-mono text-xs text-white/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display flex-1 text-2xl font-semibold text-[#f5f0e8] transition-colors group-hover:text-[#d97757] md:text-4xl">
                  {p.title}
                </span>
                <span className="hidden text-xs tracking-widest text-white/40 uppercase sm:block">
                  {p.category}
                </span>
                <span className="font-mono text-xs text-white/40">
                  {p.year}
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/40 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#d97757]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={previewRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 h-56 w-80 overflow-hidden rounded-2xl border border-[#d97757]/40 shadow-[0_0_40px_rgba(217,119,87,0.3)]"
        style={{ visibility: "hidden" }}
      >
        <Image
          src={LIST[active].image}
          alt=""
          fill
          sizes="320px"
          className="object-cover"
        />
      </div>
    </section>
  );
}
