"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useUIStore } from "@/store/ui";

type PoseKey =
  | "pointUp"
  | "pointDown"
  | "stop"
  | "thumbs"
  | "laptop"
  | "think"
  | "idle"
  | "idea"
  | "shrug"
  | "open"
  | "wave";

const POSES: Record<PoseKey, { src: string; say: string }> = {
  wave: { src: "/character/pose-11.webp", say: "Salom! Men Abdurasul 👋" },
  idle: { src: "/character/pose-7.webp", say: "Menga bosing — qiziq narsalar bor" },
  pointUp: { src: "/character/pose-1.webp", say: "Qarang, mana bu yerda!" },
  pointDown: { src: "/character/pose-2.webp", say: "Pastga tushing — loyihalarim shu yerda" },
  stop: { src: "/character/pose-3.webp", say: "Toʻxta! Avval portfolioni koʻring 😄" },
  thumbs: { src: "/character/pose-4.webp", say: "Zoʻr! Birga ishlaymizmi?" },
  laptop: { src: "/character/pose-5.webp", say: "Kod yozish — mening dunyoyim 💻" },
  think: { src: "/character/pose-6.webp", say: "Hmm… yangi gʻoya ustida oʻylayapman" },
  idea: { src: "/character/pose-8.webp", say: "Mana! Gʻoya topildi 💡" },
  shrug: { src: "/character/pose-9.webp", say: "Qaysi loyihani tanlashni bilmayapsizmi?" },
  open: { src: "/character/pose-10.webp", say: "Qanday yordam bera olaman?" },
};

const ORDER = Object.keys(POSES) as PoseKey[];
const CLICK_CYCLE: PoseKey[] = ["thumbs", "idea", "stop", "shrug", "open", "pointUp", "pointDown", "laptop"];

const CHIPS = [
  { label: "React", cls: "left-[2%] top-[18%]", depth: 38, delay: 0 },
  { label: "Next.js", cls: "right-[4%] top-[10%]", depth: 56, delay: 0.6 },
  { label: "Node.js", cls: "left-[0%] top-[52%]", depth: 70, delay: 1.1 },
  { label: "Telegram", cls: "right-[0%] top-[46%]", depth: 46, delay: 1.7 },
];

export function HeroCharacter() {
  const [pose, setPose] = useState<PoseKey>("idle");
  const [hovered, setHovered] = useState(false);
  const [burst, setBurst] = useState(0);
  const cycleRef = useRef(0);
  const lockRef = useRef(0);
  const lastActionRef = useRef(0);
  const baseRef = useRef<PoseKey>("idle");
  const reduce = useReducedMotion();
  const portraitReady = useUIStore((st) => st.portraitReady);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 16 });
  const sy = useSpring(my, { stiffness: 90, damping: 16 });
  const rotateY = useTransform(sx, [-1, 1], [-11, 11]);
  const rotateX = useTransform(sy, [-1, 1], [7, -7]);
  const moveX = useTransform(sx, [-1, 1], [-14, 14]);
  const haloX = useTransform(sx, [-1, 1], [-40, 40]);
  const haloY = useTransform(sy, [-1, 1], [-30, 30]);

  const show = useCallback((p: PoseKey, holdMs = 0) => {
    lastActionRef.current = Date.now();
    lockRef.current = holdMs ? Date.now() + holdMs : 0;
    setPose(p);
  }, []);

  // Intro wave once the loading screen is done, then settle into the base pose
  useEffect(() => {
    const delay = useUIStore.getState().loadingComplete || reduce ? 600 : 5100;
    const t1 = window.setTimeout(() => show("wave", 2600), delay);
    const t2 = window.setTimeout(() => {
      baseRef.current = "idle";
      show("idle");
    }, delay + 2700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [show, reduce]);

  // Cursor tracking (tilt + parallax)
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
      lastActionRef.current = Date.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  // Behaviour loop: idle -> think -> idea, scroll -> laptop / point down
  useEffect(() => {
    const tick = window.setInterval(() => {
      if (Date.now() < lockRef.current) return;
      const idleFor = Date.now() - lastActionRef.current;
      const scrolled = window.scrollY > window.innerHeight * 0.18;
      let next: PoseKey = "idle";
      if (scrolled) next = "pointDown";
      else if (idleFor > 14000) next = "idea";
      else if (idleFor > 7000) next = "think";
      if (next !== baseRef.current) {
        baseRef.current = next;
        setPose((cur) => (Date.now() < lockRef.current ? cur : next));
      }
    }, 500);
    return () => window.clearInterval(tick);
  }, []);

  const onClick = () => {
    const next = CLICK_CYCLE[cycleRef.current++ % CLICK_CYCLE.length];
    show(next, 3200);
    setBurst((b) => b + 1);
    window.setTimeout(() => {
      if (Date.now() >= lockRef.current) setPose(baseRef.current);
    }, 3250);
  };

  const onEnter = () => {
    setHovered(true);
    if (Date.now() >= lockRef.current && pose === "idle") show("thumbs", 1600);
    window.setTimeout(() => {
      if (Date.now() >= lockRef.current) setPose(baseRef.current);
    }, 1650);
  };

  return (
    <div className={`relative mx-auto h-[520px] w-full max-w-[560px] sm:h-[600px] lg:absolute lg:top-16 lg:right-[3%] lg:bottom-0 lg:mx-0 lg:h-auto lg:w-[46%] lg:max-w-none transition-opacity duration-500 ${portraitReady ? "opacity-100" : "opacity-0"}`}>
      {/* cursor-following halo */}
      <motion.div
        aria-hidden
        style={{ x: haloX, y: haloY }}
        className="pointer-events-none absolute top-[38%] left-1/2 h-[62%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,225,255,0.34)_0%,rgba(120,90,255,0.2)_42%,transparent_70%)] blur-3xl"
      />
      <motion.div
        aria-hidden
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute top-[40%] left-1/2 h-[64%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#38e1ff]/25"
      />

      {/* floating tech chips */}
      {CHIPS.map((c) => (
        <Chip key={c.label} chip={c} sx={sx} sy={sy} />
      ))}

      {/* character */}
      <div id="hero-portrait-target" className="absolute inset-0 z-10 [perspective:1100px]">
        <motion.button
          type="button"
          aria-label="Personaj bilan oʻynash — bosing"
          onClick={onClick}
          onPointerEnter={onEnter}
          onPointerLeave={() => setHovered(false)}
          style={{ rotateY, rotateX, x: moveX, transformStyle: "preserve-3d" }}
          whileTap={{ scale: 0.97 }}
          className="relative block h-full w-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#38e1ff]/60"
        >
          <motion.div
            className="relative h-full w-full"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {ORDER.map((k) => (
              <Image
                key={k}
                src={POSES[k].src}
                alt={k === "idle" ? "Abdurasul" : ""}
                aria-hidden={k === "idle" ? undefined : true}
                fill
                sizes="(min-width:1024px) 46vw, 90vw"
                priority={k === "idle" || k === "wave"}
                draggable={false}
                className={`pointer-events-none object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)] transition-[opacity,transform,filter] duration-300 ease-out select-none ${
                  pose === k
                    ? "scale-100 opacity-100 blur-0"
                    : "scale-[0.97] opacity-0 blur-[2px]"
                }`}
              />
            ))}
          </motion.div>

          {/* click burst */}
          <AnimatePresence>
            {burst > 0 && (
              <motion.span
                key={burst}
                aria-hidden
                initial={{ scale: 0.3, opacity: 0.8 }}
                animate={{ scale: 2.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none absolute top-[40%] left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#38e1ff]/70"
              />
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* speech bubble */}
      <div className="pointer-events-none absolute top-2 left-1/2 z-20 w-max max-w-[88%] -translate-x-1/2 lg:top-[4%] lg:left-[8%] lg:translate-x-0">
        <AnimatePresence mode="wait">
          <motion.p
            key={pose}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="relative rounded-2xl border border-white/15 bg-black/55 px-4 py-2.5 text-xs text-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-md md:text-sm"
          >
            {POSES[pose].say}
            <span
              aria-hidden
              className="absolute -bottom-1.5 left-8 h-3 w-3 rotate-45 border-r border-b border-white/15 bg-[#0b0f1c]/90"
            />
          </motion.p>
        </AnimatePresence>
      </div>

      <p
        className={`pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-md border border-[#38e1ff]/25 bg-black/40 px-3 py-1 font-mono text-[11px] whitespace-nowrap text-[#9fe9f7]/80 backdrop-blur transition-opacity ${
          hovered ? "opacity-100" : "opacity-70"
        }`}
      >
        <span className="text-[#38e1ff]">$</span> personajni bosing — har safar yangi poza
      </p>
    </div>
  );
}

function Chip({
  chip,
  sx,
  sy,
}: {
  chip: (typeof CHIPS)[number];
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}) {
  const x = useTransform(sx, [-1, 1], [-chip.depth, chip.depth]);
  const y = useTransform(sy, [-1, 1], [-chip.depth * 0.6, chip.depth * 0.6]);
  return (
    <motion.span style={{ x, y }} className={`pointer-events-none absolute z-0 hidden sm:block ${chip.cls}`}>
      <motion.span
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 4 + chip.delay, repeat: Infinity, ease: "easeInOut", delay: chip.delay }}
        className="block rounded-full border border-[#38e1ff]/30 bg-black/35 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-[#9fe9f7] backdrop-blur"
      >
        {chip.label}
      </motion.span>
    </motion.span>
  );
}
