"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { AnimatePresence, motion } from "framer-motion";
import { RobotModel, createRobotDrive, type AirTrick, type RobotDrive } from "./robot-model";

type Line = { cmd: string; out: string };
type Side = "left" | "right";
type Jump = { t0: number; dur: number; x0: number; y0: number; x1: number; y1: number; h: number; side: Side };

const LINES: Record<string, Line> = {
  about: { cmd: "whoami", out: "Abdurasul — full stack developer" },
  skills: { cmd: "ls ./stack", out: "react  next.js  node  three.js  telegram" },
  achievements: { cmd: "cat achievements.log", out: "✓ 50+ loyiha · 5+ yil tajriba" },
  projects: { cmd: "open ./projects", out: "kartani bosing → to'liq case study" },
  analytics: { cmd: "npm run stats", out: "✓ ma'lumotlar real vaqtda" },
  contact: { cmd: "ssh rasul@dev", out: "ulanish tayyor — yozing, gaplashamiz" },
};

const POKES: Line[] = [
  { cmd: "rasulbot --scan", out: "✓ tizim holati: a'lo" },
  { cmd: "git status", out: "working tree clean ✓" },
  { cmd: "ping rasuldev.uz", out: "64 bytes · time=1ms" },
  { cmd: "npm test", out: "✓ 214 passed · 0 failed" },
];

/** Acrobatics the robot picks from, in turn, when it jumps across the screen. */
const TRICKS: AirTrick[] = ["hop", "flip", "hop", "spin"];

/** Reveals text one character at a time, like a terminal. */
function Typed({ text, delay = 0 }: { text: string; delay?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) window.clearInterval(id);
      }, 28);
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [text, delay]);
  return <>{text.slice(0, n)}</>;
}

/**
 * The dev robot that travels with the visitor. It follows the page: each time a
 * new section arrives (or after a good stretch of scrolling) it leaps across the
 * screen to the opposite corner with a hop, flip or spin, lands with a shock
 * ring, greets, and reports in a terminal popup. While the page scrolls it trots.
 */
export function MascotCompanion() {
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const drive = useRef<RobotDrive>(createRobotDrive());

  const [active, setActive] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [line, setLine] = useState<Line | null>(null);
  const [lineKey, setLineKey] = useState(0);
  const [bounce, setBounce] = useState(0);

  useEffect(() => {
    const el = box.current;
    const button = btn.current;
    if (!el || !button) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = drive.current;
    const g = {
      side: "right" as Side,
      x: 0,
      y: 0,
      jump: null as Jump | null,
      shown: false,
      opacity: 0,
      lastY: window.scrollY,
      vel: 0,
      accum: 0,
      pending: null as Line | null,
      wantJump: false,
      sectionId: "",
      trickIdx: 0,
      lastLand: -10,
      last: performance.now() / 1000,
    };

    /** Where the robot stands when it is on a given side of the screen. */
    const perch = (s: Side) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const small = vw < 768;
      const margin = small ? 4 : 20;
      return {
        x: s === "right" ? vw - button.offsetWidth - margin : margin,
        y: vh - button.offsetHeight - (small ? 6 : 10),
      };
    };

    const startJump = (to: Side, from?: { x: number; y: number }, opts?: { h?: number; trick?: AirTrick; dur?: number }) => {
      const a = from ?? { x: g.x, y: g.y };
      const b = perch(to);
      const dist = Math.abs(b.x - a.x);
      g.jump = {
        t0: performance.now() / 1000,
        dur: reduce ? 0.01 : (opts?.dur ?? Math.min(1.25, 0.75 + dist / 1600)),
        x0: a.x,
        y0: a.y,
        x1: b.x,
        y1: b.y,
        h: reduce ? 0 : (opts?.h ?? Math.min(window.innerHeight * 0.3, 300)),
        side: to,
      };
      d.trick = opts?.trick ?? TRICKS[g.trickIdx++ % TRICKS.length];
      d.dir = b.x >= a.x ? 1 : -1;
      setLine(null);
    };

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now() / 1000;
      const dt = Math.min(now - g.last, 0.05);
      g.last = now;
      const vh = window.innerHeight;

      // Scroll speed drives the trot
      const sy = window.scrollY;
      const dy = sy - g.lastY;
      g.lastY = sy;
      g.vel += (dy / Math.max(dt, 0.001) - g.vel) * Math.min(1, dt * 8);
      d.walk = Math.min(Math.abs(g.vel) / 800, 1);
      if (Math.abs(g.vel) > 50) d.scroll = g.vel > 0 ? 1 : -1;

      // Appears once the hero has scrolled away, dropping in with a flip
      const want = sy > vh * 0.55;
      if (want && !g.shown) {
        g.shown = true;
        setActive(true);
        if (!g.jump) startJump("right", { x: window.innerWidth * 0.62, y: -button.offsetHeight * 1.1 }, { trick: "flip", h: vh * 0.08, dur: 1.15 });
      } else if (!want && g.shown) {
        g.shown = false;
        g.wantJump = false;
        setActive(false);
      }
      g.opacity += ((g.shown ? 1 : 0) - g.opacity) * Math.min(1, dt * 10);

      // Position: mid-jump arc, or standing on its perch
      if (g.jump) {
        const j = g.jump;
        const p = Math.min((now - j.t0) / j.dur, 1);
        g.x = j.x0 + (j.x1 - j.x0) * p;
        g.y = j.y0 + (j.y1 - j.y0) * p - 4 * p * (1 - p) * j.h;
        if (p >= 1) {
          g.jump = null;
          g.side = j.side;
          g.lastLand = now;
          g.accum = 0;
          d.hop = -1;
          setSide(j.side);
          if (g.pending) {
            setLine(g.pending);
            setLineKey((k) => k + 1);
            g.pending = null;
            d.cue = "hello";
            d.cueId += 1;
          }
        } else {
          d.hop = p;
        }
      } else {
        const pr = perch(g.side);
        g.x = pr.x;
        g.y = pr.y;
        d.hop = -1;
        if (g.shown) {
          g.accum += Math.abs(dy);
          const ready = now - g.lastLand > 0.6;
          // New section arrived, or a long scroll: leap to the other corner
          if (ready && (g.wantJump || (!reduce && g.accum > vh * 1.1))) {
            g.wantJump = false;
            startJump(g.side === "right" ? "left" : "right");
          }
        }
      }

      el.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0)`;
      el.style.opacity = g.opacity.toFixed(3);
      el.style.visibility = g.opacity < 0.01 ? "hidden" : "visible";
      button.style.pointerEvents = g.opacity > 0.6 ? "auto" : "none";
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Layout shifts can re-trigger the same section: only react to a new one
          if (e.isIntersecting && LINES[e.target.id] && e.target.id !== g.sectionId) {
            g.sectionId = e.target.id;
            g.pending = LINES[e.target.id];
            g.wantJump = g.shown;
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    Object.keys(LINES).forEach((id) => {
      const target = document.getElementById(id);
      if (target) io.observe(target);
    });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  // Close the popup after a while
  useEffect(() => {
    if (!line) return;
    const id = window.setTimeout(() => setLine(null), 5200);
    return () => window.clearTimeout(id);
  }, [line, lineKey]);

  return (
    <div ref={box} className="pointer-events-none fixed top-0 left-0 z-[80] will-change-transform" style={{ opacity: 0, visibility: "hidden" }}>
      <div className={`absolute bottom-full mb-0.5 ${side === "right" ? "right-1" : "left-1"}`}>
        <AnimatePresence mode="wait">
          {line && (
            <motion.div
              key={line.cmd + lineKey}
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              style={{ transformOrigin: side === "right" ? "bottom right" : "bottom left" }}
              className="term-bubble w-[210px] md:w-[250px]"
            >
              <div className="term-bubble-bar">
                <span />
                <span />
                <span />
                <em>rasulbot</em>
              </div>
              <div className="px-3 py-2.5 font-mono text-[12px] leading-5">
                <div>
                  <span className="text-[#38e1ff]">❯</span> <span className="text-[#e6edf3]">{line.cmd}</span>
                </div>
                <div className="text-[#9fb3bf]">
                  <Typed text={line.out} delay={260} />
                  <span className="term-caret" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        ref={btn}
        type="button"
        aria-label="Robot yordamchi"
        style={{ pointerEvents: "none" }}
        onClick={() => {
          setLine(POKES[Math.floor(Math.random() * POKES.length)]);
          setLineKey((k) => k + 1);
          setBounce((b) => b + 1);
        }}
        className="block h-[112px] w-[112px] md:h-[168px] md:w-[168px]"
      >
        <Canvas
          frameloop={active ? "always" : "never"}
          dpr={[1, 1.75]}
          camera={{ position: [0, 1.2, 6.2], fov: 32 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ camera }) => camera.lookAt(0, 0.3, 0)}
        >
          <ambientLight intensity={0.3} />
          <directionalLight position={[3, 5, 4]} intensity={1.8} />
          <directionalLight position={[-4, 2, -3]} intensity={2} color="#38e1ff" />
          <Environment resolution={64} frames={1}>
            <Lightformer form="rect" intensity={2.5} position={[0, 4, 2]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={2.5} position={[-4, 1, 1]} rotation={[0, Math.PI / 2, 0]} scale={[3, 3, 1]} color="#38e1ff" />
          </Environment>
          <Suspense fallback={null}>
            <RobotModel position={[0, -1.1, 0]} scale={0.44} bounceKey={bounce} typing={false} drive={drive} />
          </Suspense>
        </Canvas>
      </button>
    </div>
  );
}

export default MascotCompanion;
