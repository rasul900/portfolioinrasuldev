"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    no: "01",
    label: "Kim man",
    title: "Abdurasul — full stack developer.",
    text: "RASUL DEV asoschisiman. 5+ yildan beri g'oyalarni ishlaydigan raqamli mahsulotlarga aylantiraman.",
  },
  {
    no: "02",
    label: "Nima qilaman",
    title: "Tez, chiroyli va aqlli web.",
    text: "React, Next.js, Node.js va Telegram botlar: bizneslar uchun web-ilovalar, avtomatlashtirish va 3D tajribalar.",
  },
  {
    no: "03",
    label: "Nima uchun",
    title: "Chunki mahsulot his qilinishi kerak.",
    text: "Har bir loyiha — qasddan yaratilgan raqamli san'at asari. 50+ loyiha, har birida bir xil e'tibor.",
  },
];

export function AboutStory() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.dataset.pinned = "true";
      const chapters = gsap.utils.toArray<HTMLElement>(".story-chapter", root);
      const portrait = root.querySelector<HTMLElement>(".story-portrait");
      const aura = root.querySelector<HTMLElement>(".story-aura");
      const bar = root.querySelector<HTMLElement>(".story-bar");

      gsap.set(chapters.slice(1), { autoAlpha: 0, y: 48 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      chapters.forEach((ch, i) => {
        if (i === 0) return;
        const at = i - 0.35;
        tl.to(chapters[i - 1], { autoAlpha: 0, y: -48, duration: 0.35 }, at);
        tl.to(ch, { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.15);
      });
      tl.to({}, { duration: 0.6 }, chapters.length - 1);
      const total = tl.duration();
      if (portrait) tl.fromTo(portrait, { scale: 0.92, xPercent: 6 }, { scale: 1.08, xPercent: -4, duration: total }, 0);
      if (aura) tl.fromTo(aura, { opacity: 0.35 }, { opacity: 1, duration: total }, 0);
      if (bar) tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: total }, 0);

      return () => {
        delete root.dataset.pinned;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="story"
      aria-label="Men haqimda hikoya"
      className="group relative overflow-hidden bg-black px-6 py-24 data-[pinned=true]:flex data-[pinned=true]:h-screen data-[pinned=true]:items-center data-[pinned=true]:py-0"
    >
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 md:grid-cols-2">
        <div className="relative order-2 md:order-1">
          <div
            aria-hidden
            className="absolute top-8 bottom-8 -left-6 hidden w-px bg-white/10 group-data-[pinned=true]:block"
          >
            <div className="story-bar h-full origin-top bg-[#d97757]" />
          </div>

          <div className="flex flex-col gap-16 group-data-[pinned=true]:grid group-data-[pinned=true]:gap-0 group-data-[pinned=true]:[&>*]:col-start-1 group-data-[pinned=true]:[&>*]:row-start-1">
            {CHAPTERS.map((c) => (
              <article key={c.no} className="story-chapter">
                <p className="font-mono text-sm tracking-[0.3em] text-[#d97757] uppercase">
                  {c.no} — {c.label}
                </p>
                <h2 className="font-display mt-5 text-4xl leading-[1.05] font-bold text-[#f5f0e8] md:text-6xl">
                  {c.title}
                </h2>
                <p className="mt-6 max-w-lg text-base leading-8 text-white/60 md:text-lg">{c.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="relative order-1 mx-auto h-[52vh] w-full max-w-[420px] md:order-2 md:h-[72vh] md:max-w-none">
          <div aria-hidden className="story-aura intro-portrait-aura" />
          <Image
            src="/intro-portrait.webp"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 768px) 90vw, 560px"
            className="story-portrait intro-portrait-img object-contain object-bottom"
          />
        </div>
      </div>
    </section>
  );
}
