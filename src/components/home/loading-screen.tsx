"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useUIStore } from "@/store/ui";

const DURATION = 3.5;

export function LoadingScreen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const setLoadingComplete = useUIStore((s) => s.setLoadingComplete);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const counter = { val: 0 };
    const progressTween = gsap.to(counter, {
      val: 100,
      duration: DURATION - 0.4,
      ease: "power2.inOut",
      onUpdate: () => setProgress(Math.round(counter.val)),
    });

    const tl = gsap.timeline({ delay: 0.2 });
    tl.from(".loading-text", { y: 24, opacity: 0, duration: 0.8, ease: "power3.out" });
    tl.from(".loading-progress", { y: 16, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.4");
    tl.from(".loading-character", { x: 40, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.7");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = useUIStore.getState();
    state.setPortraitReady(false);

    const finish = () => {
      useUIStore.getState().setPortraitReady(true);
      gsap.to(container, {
        opacity: 0,
        duration: 0.5,
        ease: "power1.out",
        onComplete: () => {
          container.style.display = "none";
        },
      });
    };

    const exitTl = gsap.timeline({
      delay: DURATION,
      onComplete: () => setLoadingComplete(true),
    });

    exitTl.to(".loading-content", { opacity: 0, y: -12, duration: 0.4 }, 0);
    exitTl.add(() => {
      container.style.pointerEvents = "none";
    }, 0.2);

    const character = container.querySelector<HTMLElement>(".loading-character");
    const target = document.getElementById("hero-portrait-target");
    const img = container.querySelector<HTMLImageElement>(".intro-portrait-img");

    if (character && target && img && !reduceMotion) {
      // Where the cut-out really sits inside its contain-box, and where it must land.
      const cr = character.getBoundingClientRect();
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 919 / 1140;
      const rw = Math.min(cr.width, cr.height * ratio);
      const rh = rw / ratio;
      const left = cr.left + (cr.width - rw) / 2;
      const top = cr.bottom - rh;
      const tb = target.getBoundingClientRect();
      const POSE_RATIO = 0.75;
      const tw = Math.min(tb.width, tb.height * POSE_RATIO);
      const t = { left: tb.left + (tb.width - tw) / 2, top: tb.bottom - tw / POSE_RATIO, width: tw };
      const sc = t.width / rw;

      gsap.set(character, { transformOrigin: "0 0" });
      exitTl.to(
        character,
        {
          x: t.left - cr.left - sc * (left - cr.left),
          y: t.top - cr.top - sc * (top - cr.top),
          scale: sc,
          duration: 1.15,
          ease: "power3.inOut",
        },
        0.25
      );
      exitTl.to(".intro-portrait-fade, .intro-portrait-aura", { opacity: 0, duration: 0.6 }, 0.25);
      exitTl.to(container, { backgroundColor: "rgba(0,0,0,0)", duration: 1.0, ease: "power2.inOut" }, 0.35);
      exitTl.add(finish, 1.45);
    } else {
      exitTl.to(container, { opacity: 0, duration: 0.5 }, 0.2);
      exitTl.add(finish, 0.8);
    }

    return () => {
      progressTween.kill();
      tl.kill();
      exitTl.kill();
    };
  }, [setLoadingComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[200] overflow-hidden bg-black"
      aria-label="Loading"
      aria-live="polite"
    >
      <div className="loading-content relative z-10 flex h-full flex-col justify-center px-8 md:px-16 lg:px-24">
        <div className="loading-text max-w-xl">
          <p className="font-display text-sm font-light tracking-[0.45em] text-white/70 uppercase md:text-base">
            ABDURASUL
          </p>
          <h1 className="font-display text-5xl font-bold tracking-tight text-[#f5f0e8] md:text-7xl lg:text-8xl">
            DEV
          </h1>
          <p className="mt-4 text-xs tracking-[0.35em] text-white/40 uppercase md:text-sm">
            Creative Developer
          </p>
        </div>

        <div className="loading-progress mt-12 md:mt-16">
          <div className="flex items-end gap-1">
            <span className="font-mono text-4xl font-bold tabular-nums text-[#d97757] md:text-5xl">
              {progress}
            </span>
            <span className="mb-1 text-lg text-white/35 md:text-xl">%</span>
          </div>
          <div className="mt-4 h-px w-48 overflow-hidden bg-white/10 md:w-56">
            <div
              className="h-full origin-left bg-[#d97757] transition-transform duration-150"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </div>
      </div>

      <div className="loading-character pointer-events-none absolute right-0 bottom-0 h-[70vh] w-[min(95vw,560px)] md:h-[88vh] md:w-[min(52vw,700px)]">
        <div aria-hidden className="intro-portrait-aura" />
        <Image
          src="/intro-portrait.webp"
          alt=""
          fill
          priority
          unoptimized
          className="intro-portrait-img object-contain object-bottom"
          sizes="(max-width: 768px) 95vw, 700px"
        />
        <div aria-hidden className="intro-portrait-fade" />
      </div>
    </div>
  );
}
