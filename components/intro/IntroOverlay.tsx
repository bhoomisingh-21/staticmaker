"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { introFinale, introOneLiners } from "@/lib/content";
import { adsForViewport, flightFor, type IntroAd } from "@/lib/introAds";
import IntroAdCard from "./IntroAdCard";
import IntroFinale from "./IntroFinale";
import "./intro.css";

const SEEN_KEY = "ms_intro_seen";
const LINE_KEY = "ms_intro_line";

type Phase = "canvas" | "fly" | "stack" | "fan" | "settle" | "compress" | "hero" | "line" | "reveal";

type Run = { mobile: boolean; reduce: boolean; line: string };

type Pose = { x: number; y: number; rotate: number; scale: number; opacity: number };

const DESKTOP = { fly: 300, stack: 1780, fan: 2220, settle: 2440, compress: 2580, hero: 2680, line: 3220, reveal: 3900, revealMs: 700 };
const MOBILE = { fly: 220, stack: 1400, fan: 1780, settle: 1960, compress: 2080, hero: 2160, line: 2660, reveal: 3240, revealMs: 620 };

const FAN = [
  { rotate: 12, x: 20 },
  { rotate: -12, x: -20 },
  { rotate: 6, x: 6 },
];

const CONFETTI = [
  { x: -120, y: -140, r: 40, bg: "#FF5FAE", w: 8, h: 14 },
  { x: 130, y: -120, r: -32, bg: "#D9FF3F", w: 12, h: 8 },
  { x: -150, y: 10, r: 24, bg: "#0E0E0E", w: 7, h: 16 },
  { x: 160, y: 24, r: 64, bg: "#FF8AC4", w: 10, h: 10 },
  { x: -30, y: -170, r: -18, bg: "#D9FF3F", w: 9, h: 14 },
  { x: 46, y: -156, r: 28, bg: "#FF5FAE", w: 14, h: 7 },
  { x: -168, y: -70, r: 72, bg: "#FFFFFF", w: 8, h: 12 },
  { x: 176, y: -48, r: -48, bg: "#0E0E0E", w: 6, h: 16 },
  { x: 18, y: 150, r: 16, bg: "#FF8AC4", w: 11, h: 8 },
  { x: -96, y: 146, r: -26, bg: "#D9FF3F", w: 8, h: 8 },
  { x: 108, y: 128, r: 44, bg: "#FF5FAE", w: 7, h: 13 },
];

function safeGet(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* Safari private mode can throw. */
  }
}

function pickLine() {
  const saved = safeGet(LINE_KEY);
  if (saved && introOneLiners.includes(saved)) return saved;
  const line = introOneLiners[Math.floor(Math.random() * introOneLiners.length)];
  safeSet(LINE_KEY, line);
  return line;
}

function measureTarget() {
  const art = document.querySelector(".hero-art");
  if (!art) return { x: 0, y: -40, scale: 1.08 };
  const rect = art.getBoundingClientRect();
  const canvasW = window.innerWidth <= 640 ? 260 : 340;
  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top + rect.height / 2 - window.innerHeight / 2,
    scale: Math.min(1.28, Math.max(1.04, rect.width / canvasW)),
  };
}

function focusMain() {
  const main = document.getElementById("main");
  if (!main) return;
  if (!main.hasAttribute("tabindex")) main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

function originPose(x: number, y: number, spin: number, mobile: boolean): Pose {
  const len = Math.hypot(x, y) || 1;
  const dist = mobile ? 520 : 980;
  return { x: (x / len) * dist, y: (y / len) * dist, rotate: spin, scale: 0.42, opacity: 0 };
}

export default function IntroOverlay() {
  const [active, setActive] = useState(true);
  const [run, setRun] = useState<Run | null>(null);
  const [phase, setPhase] = useState<Phase>("canvas");
  const [fast, setFast] = useState(false);
  const [burst, setBurst] = useState(false);
  const [target, setTarget] = useState({ x: 0, y: -36, scale: 1.08 });
  const timers = useRef<number[]>([]);
  const started = useRef(0);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (safeGet(SEEN_KEY) === "1") {
      setActive(false);
      return;
    }

    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const line = pickLine();
    started.current = performance.now();
    setRun({ mobile, reduce, line });

    document.documentElement.classList.add("ms-intro-on");
    const blockTouch = (event: TouchEvent) => event.preventDefault();
    document.addEventListener("touchmove", blockTouch, { passive: false });

    let closed = false;
    const later = (ms: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, ms));
    };
    const clearTimers = () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
    const release = () => {
      clearTimers();
      document.documentElement.classList.remove("ms-intro-on");
      document.removeEventListener("touchmove", blockTouch);
      window.removeEventListener("keydown", onKey);
    };
    const goReveal = (quick: boolean) => {
      if (closed) return;
      closed = true;
      clearTimers();
      safeSet(SEEN_KEY, "1");
      setTarget(measureTarget());
      setFast(quick);
      setPhase("reveal");
      const ms = quick ? 300 : reduce ? 280 : mobile ? MOBILE.revealMs : DESKTOP.revealMs;
      later(ms, () => {
        release();
        focusMain();
        setActive(false);
      });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        goReveal(true);
      }
    };

    skipRef.current = () => goReveal(true);
    window.addEventListener("keydown", onKey);

    if (reduce) {
      later(800, () => goReveal(false));
    } else {
      const T = mobile ? MOBILE : DESKTOP;
      later(T.fly, () => setPhase("fly"));
      later(T.stack, () => setPhase("stack"));
      later(T.fan, () => setPhase("fan"));
      later(T.settle, () => setPhase("settle"));
      later(T.compress, () => setPhase("compress"));
      later(T.hero, () => {
        setBurst(true);
        setPhase("hero");
      });
      later(T.line, () => setPhase("line"));
      later(T.reveal, () => goReveal(false));
    }

    return () => {
      closed = true;
      release();
    };
  }, []);

  if (!active) return null;
  if (!run) {
    return (
      <div className="ms-intro" role="presentation">
        <div className="ms-curtain" />
      </div>
    );
  }

  const mobile = run.mobile;
  const reduce = run.reduce;
  const ads = adsForViewport(mobile);
  const showLine = reduce || phase === "line" || phase === "reveal";
  const words = run.line.split(" ");
  const hot = phase !== "reveal" && phase !== "line";

  function onBackdrop(event: React.MouseEvent) {
    if ((event.target as HTMLElement).closest("button")) return;
    if (performance.now() - started.current < 1000) return;
    skipRef.current();
  }

  return (
    <div className="ms-intro" role="presentation" onClick={onBackdrop}>
      <motion.div
        className="ms-curtain"
        initial={reduce ? { opacity: 0 } : false}
        animate={
          phase === "reveal"
            ? reduce
              ? { opacity: 0 }
              : { y: "-100%" }
            : reduce
              ? { opacity: 1 }
              : { y: "0%" }
        }
        transition={
          phase === "reveal"
            ? { duration: fast ? 0.3 : reduce ? 0.28 : mobile ? 0.62 : 0.7, ease: [0.65, 0, 0.35, 1] }
            : { duration: reduce ? 0.25 : 0 }
        }
      >
        <div className="ms-slot" aria-hidden="true">
          <motion.div
            className="ms-canvas"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={
              phase === "compress"
                ? { scale: 0.96, opacity: 1 }
                : phase === "reveal"
                  ? { scale: 1, opacity: reduce ? 0 : 1 }
                  : { scale: 1, opacity: 1 }
            }
            transition={
              phase === "canvas" || phase === "fly"
                ? { type: "spring", stiffness: 180, damping: 18 }
                : { duration: 0.18 }
            }
          />
        </div>
      </motion.div>

      {!reduce && !fast && (
        <div className="ms-cards" aria-hidden="true">
          {ads.map((ad, index) => (
            <FlyingCard key={ad.id} ad={ad} index={index} count={ads.length} phase={phase} mobile={mobile} hot={hot} />
          ))}
          <AnimatePresence>
            {burst && phase !== "reveal" && (
              <motion.div key="burst" className="ms-slot ms-burst" exit={{ opacity: 0 }}>
                <motion.div
                  className="ms-flash"
                  initial={{ opacity: 0, scale: 0.45 }}
                  animate={{ opacity: [0, 0.9, 0], scale: [0.45, 1.15, 1.65] }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
                {CONFETTI.map((bit, index) => (
                  <motion.span
                    key={index}
                    className="ms-bit"
                    style={{ width: bit.w, height: bit.h, background: bit.bg }}
                    initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                    animate={{ x: bit.x, y: bit.y + 24, rotate: bit.r, opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="ms-kicker">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: phase === "reveal" ? 0 : 1, y: 0 }}
          transition={{ duration: 0.35, delay: reduce ? 0 : 0.05 }}
        >
          {introFinale.kicker}
        </motion.p>
      </div>

      <p className="ms-line" aria-live="polite">
        {words.map((word, index) => (
          <motion.span
            key={`${word}-${index}`}
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            animate={
              phase === "reveal"
                ? { opacity: 0, y: reduce ? 0 : -10 }
                : showLine
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: reduce ? 0 : 14 }
            }
            transition={{ duration: reduce ? 0.25 : 0.28, delay: phase === "reveal" || reduce ? 0 : index * 0.055, ease: "easeOut" }}
          >
            {word}
          </motion.span>
        ))}
      </p>

      <div className="ms-slot ms-finale" aria-hidden="true">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={
            phase === "reveal"
              ? reduce
                ? { x: 0, y: 0, scale: 1, opacity: 0 }
                : { x: target.x, y: target.y, scale: target.scale, opacity: [1, 1, 0] }
              : phase === "hero"
                ? { x: 0, y: 0, scale: [0.96, 1.04, 1], opacity: 1 }
                : phase === "line" || reduce
                  ? { x: 0, y: 0, scale: 1, opacity: 1 }
                  : { x: 0, y: 0, scale: 0.92, opacity: 0 }
          }
          transition={
            phase === "reveal"
              ? { duration: fast ? 0.3 : reduce ? 0.28 : mobile ? 0.62 : 0.7, ease: [0.45, 0, 0.2, 1] }
              : phase === "hero"
                ? { duration: 0.42, ease: [0.16, 0.84, 0.32, 1] }
                : { duration: reduce ? 0.25 : 0.2 }
          }
        >
          <IntroFinale />
        </motion.div>
      </div>

      <button type="button" className="ms-skip" onClick={() => skipRef.current()}>
        Skip intro
      </button>
    </div>
  );
}

function FlyingCard({
  ad,
  index,
  count,
  phase,
  mobile,
  hot,
}: {
  ad: IntroAd;
  index: number;
  count: number;
  phase: Phase;
  mobile: boolean;
  hot: boolean;
}) {
  const flight = flightFor(index, mobile);
  const stackScale = mobile ? 0.62 : 0.74;
  const stack: Pose = { x: 0, y: 0, rotate: 0, scale: stackScale, opacity: 1 };
  const fromTop = count - 1 - index;
  let pose: Pose;
  if (phase === "canvas") pose = originPose(flight.x, flight.y, flight.spin, mobile);
  else if (phase === "fly") pose = { x: flight.x, y: flight.y, rotate: flight.rot, scale: flight.scale, opacity: 1 };
  else if (phase === "fan" && fromTop < 3) pose = { ...stack, rotate: FAN[fromTop].rotate, x: FAN[fromTop].x };
  else if (phase === "compress") pose = { ...stack, scale: stackScale * 0.96 };
  else if (phase === "hero" || phase === "line" || phase === "reveal") pose = { x: 0, y: 0, rotate: 0, scale: stackScale * 0.9, opacity: 0 };
  else pose = stack;

  const spring = { type: "spring" as const, stiffness: flight.stiffness, damping: flight.damping, delay: flight.delay };
  const transition =
    phase === "fly"
      ? { x: spring, y: spring, rotate: spring, scale: spring, opacity: { duration: 0.22, delay: flight.delay } }
      : phase === "stack"
        ? { type: "spring" as const, stiffness: 260, damping: 20, delay: index * 0.03 }
        : phase === "fan" || phase === "settle"
          ? { type: "spring" as const, stiffness: 320, damping: 18 }
          : { duration: 0.2, ease: "easeOut" as const };

  return (
    <div className="ms-card-anchor" style={{ zIndex: index + 2 }}>
      <motion.div
        className={hot ? "ms-card-hot" : undefined}
        initial={originPose(flight.x, flight.y, flight.spin, mobile)}
        animate={pose}
        transition={transition}
      >
        <IntroAdCard ad={ad} />
      </motion.div>
    </div>
  );
}
