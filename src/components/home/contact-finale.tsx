"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Send } from "lucide-react";
import { Magnetic } from "@/components/ui/magnetic";
import { SITE } from "@/lib/constants";

gsap.registerPlugin(ScrollTrigger);

export function ContactFinale() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: root, start: "top 85%", end: "center center", scrub: 0.8 };
      gsap.fromTo(root.querySelector(".finale-shade"), { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: st });
      gsap.fromTo(root.querySelector(".finale-portrait"), { yPercent: 28 }, { yPercent: 0, ease: "none", scrollTrigger: st });
      gsap.fromTo(root.querySelector(".finale-aura"), { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: st });
      gsap.from(root.querySelectorAll(".finale-copy > *"), {
        y: 40,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 55%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="finale" aria-label="Yakuniy sahna" className="relative isolate flex min-h-[90vh] items-end overflow-hidden bg-[#0a0908] px-6">
      <div aria-hidden className="finale-shade absolute inset-0 -z-10 bg-black" />
      <div className="relative mx-auto grid w-full max-w-7xl items-end gap-8 md:grid-cols-2">
        <div className="finale-copy self-center py-24">
          <p className="font-mono text-sm tracking-[0.3em] text-[#d97757] uppercase">Keyingi loyiha</p>
          <h2 className="font-display mt-4 text-5xl leading-[1.02] font-bold text-[#f5f0e8] md:text-7xl">
            Keling, birga yarataylik.
          </h2>
          <p className="mt-6 max-w-md text-white/55">G&apos;oyangiz bormi? Uni ishlaydigan, esda qoladigan mahsulotga aylantiramiz.</p>
          <div className="mt-10">
            <Magnetic strength={0.25}>
              <a
                href={SITE.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="interactive inline-flex items-center gap-3 rounded-full bg-[#d97757] px-8 py-4 text-base font-semibold text-black shadow-[0_0_40px_rgba(217,119,87,0.4)] transition-shadow hover:shadow-[0_0_60px_rgba(217,119,87,0.65)]"
              >
                <Send className="h-4 w-4" /> Telegram orqali yozish
              </a>
            </Magnetic>
          </div>
        </div>

        <div className="relative mx-auto h-[60vh] w-full max-w-[460px] md:h-[78vh]">
          <div aria-hidden className="finale-aura intro-portrait-aura" />
          <Image
            src="/intro-portrait.webp"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 768px) 90vw, 460px"
            className="finale-portrait intro-portrait-img object-contain object-bottom"
          />
        </div>
      </div>
    </section>
  );
}
