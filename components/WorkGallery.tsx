"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { contact } from "@/content/profile";
import { work, type Work } from "@/content/work";
import { setActiveCard } from "@/lib/activeCard";
import { haptic } from "@/lib/feedback";
import { ArrowRight, ArrowUpRight, Close, GitHub, WhatsApp } from "./icons";
import { LiquidButton } from "./LiquidButton";
import { TechMarquee } from "./TechMarquee";
import { TechIcon } from "./techIcons";

const selectedWork = work.filter((item) => item.showOnHome);
const COUNT = selectedWork.length;
const SEGMENTS = Math.max(1, COUNT - 1);

// Generous scroll runway paired with a damped spring so wheel and trackpad scroll both feel silky.
const RUNWAY_VH = Math.max(140, COUNT * 110);

function heroShot(item: Work) {
  if (item.id === "an-nahda-academy") return item.shots[0] ?? item.cover;
  if (item.id === "nahda-shop") return item.shots[1] ?? item.cover;
  return item.cover;
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

/** Maps raw segment progress 0..1 to continuous eased wipe progress with gentle dwell ends. */
function segmentWipe(local: number) {
  const dwell = 0.08;
  if (local <= dwell) return 0;
  if (local >= 1 - dwell) return 1;
  return smoothstep((local - dwell) / (1 - dwell * 2));
}

export function WorkGallery() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Work | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      {reduce ? (
        <StaticWorkList onOpen={setOpen} />
      ) : (
        <PinnedWorkStage onOpen={setOpen} />
      )}
      <WorkSheet item={open} onClose={close} />
    </>
  );
}

/**
 * Scroll-scrubbed diagonal corner-wipe showcase inspired by Valentin's editorial stage,
 * adapted to Siyam's sticky split layout and landscape product screenshots.
 */
const easeExpo = [0.16, 1, 0.3, 1] as const;

const slotVariants = {
  enter: (dir: number) => ({ y: dir > 0 ? "110%" : "-110%", opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (dir: number) => ({ y: dir > 0 ? "-110%" : "110%", opacity: 0 }),
};

const wordVariants = {
  enter: (dir: number) => ({
    y: dir > 0 ? "118%" : "-118%",
    rotate: dir > 0 ? 2.5 : -2.5,
    opacity: 0,
  }),
  center: { y: "0%", rotate: 0, opacity: 1 },
  exit: (dir: number) => ({
    y: dir > 0 ? "-118%" : "118%",
    rotate: dir > 0 ? -1.8 : 1.8,
    opacity: 0,
  }),
};

const lineVariants = {
  enter: (dir: number) => ({ y: dir > 0 ? "105%" : "-105%", opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (dir: number) => ({ y: dir > 0 ? "-105%" : "105%", opacity: 0 }),
};

function PinnedWorkStage({ onOpen }: { onOpen: (item: Work) => void }) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const seamRef = useRef<HTMLSpanElement | null>(null);
  const ruleRef = useRef<HTMLSpanElement | null>(null);
  const [{ active, dir }, setSlide] = useState({ active: 0, dir: 1 });
  const activeRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  // Light spring so Lenis smooth scroll drives the wipe fluidly without double-lag.
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    mass: 0.25,
  });

  const applyProgress = useCallback((raw: number) => {
    const p = Math.max(0, Math.min(1, raw));
    const scaled = p * SEGMENTS; // 0 .. SEGMENTS
    const baseIdx = Math.min(SEGMENTS - 1, Math.floor(scaled));
    const local = scaled - baseIdx; // 0 .. 1 inside current transition
    const e = COUNT === 1 ? 0 : segmentWipe(local);
    const split = (1 - e) * 100; // 100 -> 0 as incoming replaces outgoing
    // Symmetric diagonal breathing gap so the rounded corners kiss cleanly without overlapping.
    const gx = Math.sin(e * Math.PI) * 1.5;
    const gy = gx * 1.6; // matches aspect-[16/10] so the gap is optically square

    for (let i = 0; i < COUNT; i++) {
      const card = cardRefs.current[i];
      const img = imgRefs.current[i];
      const badge = badgeRefs.current[i];
      if (!card || !img) continue;

      let clip: string;
      let scale = 1;
      let tx = 0;
      let ty = 0;
      let opacity = 1;
      let badgeAlpha = 0;

      if (i < baseIdx) {
        // Completely exited toward top-left.
        clip = "inset(0% 100% 100% 0% round 1rem)";
        scale = 0.8;
        tx = -12;
        ty = -12;
        opacity = 0;
      } else if (i === baseIdx) {
        // Outgoing: shrinks smoothly with rounded corners on all 4 sides toward top-left.
        const r = Math.min(100, e * 100 + gx);
        const b = Math.min(100, e * 100 + gy);
        clip = `inset(0% ${r.toFixed(2)}% ${b.toFixed(2)}% 0% round 1rem)`;
        scale = 1 - e * 0.14;
        tx = -e * 8;
        ty = -e * 8;
        opacity = r >= 99.2 || b >= 99.2 ? 0 : 1;
        badgeAlpha = e < 0.08 ? 1 - e / 0.08 : 0;
      } else if (i === baseIdx + 1) {
        // Incoming: expands smoothly with rounded corners on all 4 sides from bottom-right.
        const l = Math.min(100, split + gx);
        const t = Math.min(100, split + gy);
        clip = `inset(${t.toFixed(2)}% 0% 0% ${l.toFixed(2)}% round 1rem)`;
        scale = 1.18 - e * 0.18;
        tx = (1 - e) * 8;
        ty = (1 - e) * 8;
        opacity = l >= 99.2 || t >= 99.2 ? 0 : 1;
        badgeAlpha = e > 0.9 ? (e - 0.9) / 0.1 : 0;
      } else {
        // Waiting collapsed at bottom-right.
        clip = "inset(100% 0% 0% 100% round 1rem)";
        scale = 1.18;
        tx = 10;
        ty = 10;
        opacity = 0;
      }

      card.style.clipPath = clip;
      card.style.opacity = opacity === 0 ? "0" : "1";
      img.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`;
      if (badge) {
        badge.style.opacity = badgeAlpha.toFixed(3);
      }
    }

    // Subtle signal-orange anchor dot centered inside the rounded diagonal gap during a wipe.
    if (seamRef.current) {
      const midActive = e > 0.08 && e < 0.92;
      seamRef.current.style.opacity = midActive ? "1" : "0";
      seamRef.current.style.left = `${split.toFixed(2)}%`;
      seamRef.current.style.top = `${split.toFixed(2)}%`;
    }

    // Signal hairline sweeps across the details divider in exact sync with the image wipe.
    if (ruleRef.current) {
      const pulse = Math.sin(e * Math.PI);
      ruleRef.current.style.transform = `scaleX(${pulse.toFixed(3)})`;
      ruleRef.current.style.opacity = (pulse * 0.95).toFixed(3);
    }

    // Swap active metadata cleanly at the midpoint, preserving scroll direction.
    const nextIdx = Math.min(COUNT - 1, Math.round(scaled));
    if (nextIdx !== activeRef.current) {
      const nextDir = nextIdx > activeRef.current ? 1 : -1;
      activeRef.current = nextIdx;
      setSlide({ active: nextIdx, dir: nextDir });
    }

    // Sync the left sidebar card deck: flip back to Identity (0) as soon as the pinned
    // stage finishes so Card 4 -> Card 1 finishes flipping right beside "View all works".
    const runway = runwayRef.current;
    if (runway) {
      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight;
      const inProjects = rect.top <= vh * 0.45 && rect.bottom >= vh * 1.04;
      setActiveCard(inProjects ? nextIdx : 0);
    }
  }, []);

  // Initialize exact state on mount and catch instant jumps past #work (e.g. Back to top / #closing).
  useEffect(() => {
    applyProgress(smoothProgress.get());

    const syncBounds = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight;
      const inProjects = rect.top <= vh * 0.45 && rect.bottom >= vh * 1.04;
      setActiveCard(inProjects ? activeRef.current : 0);
    };

    window.addEventListener("scroll", syncBounds, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncBounds);
      setActiveCard(0);
    };
  }, [applyProgress, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", applyProgress);

  const current = selectedWork[active];

  return (
    <div
      ref={runwayRef}
      className="relative"
      style={{ height: `${RUNWAY_VH}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center py-6 sm:py-10">
        {/* Top stage label: direction-aware rolling category + timeline */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex h-6 items-center gap-2.5 overflow-hidden" aria-live="polite">
            <motion.span
              key={`dot-${current.id}`}
              aria-hidden
              initial={{ scale: 0.4, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              className="size-1.5 shrink-0 rounded-full bg-signal"
            />
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.span
                key={current.id}
                custom={dir}
                variants={slotVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: easeExpo }}
                className="flex items-center gap-2 text-[0.8125rem]"
              >
                <span className="font-medium text-bone/90">{current.kind}</span>
                {current.featured && (
                  <span className="text-signal">Featured</span>
                )}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="h-5 overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.span
                key={`time-${current.id}`}
                custom={dir}
                variants={slotVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, delay: 0.04, ease: easeExpo }}
                className="inline-block text-[0.8125rem] tabular-nums text-mute"
              >
                {current.timeline}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Center pinned diagonal-wipe stage */}
        <div className="relative">
          {/* Subtle ambient signal glow behind active frame (static, zero per-frame blur cost) */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 rounded-[2.5rem] bg-[radial-gradient(60%_55%_at_55%_45%,rgb(255_90_31/0.11),transparent_72%)]"
          />

          <div className="relative grid aspect-[16/10] w-full">
            {selectedWork.map((item, i) => {
              const hero = heroShot(item);
              const isCurrent = i === active;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    cardRefs.current[i] = node;
                  }}
                  type="button"
                  tabIndex={isCurrent ? 0 : -1}
                  aria-hidden={!isCurrent}
                  aria-label={`Explore ${item.name}`}
                  aria-haspopup="dialog"
                  onClick={() => {
                    haptic(8);
                    onOpen(item);
                  }}
                  style={{
                    zIndex: COUNT - i,
                    clipPath:
                      i === 0
                        ? "inset(0% 0% 0% 0% round 1rem)"
                        : "inset(100% 0% 0% 100% round 1rem)",
                  }}
                  className={`group/card relative block overflow-hidden rounded-2xl bg-ink-2 text-left [grid-area:1/1] will-change-[clip-path,opacity] ${
                    isCurrent ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
                  }`}
                >
                  <div
                    ref={(node) => {
                      imgRefs.current[i] = node;
                    }}
                    className="relative h-full w-full origin-[25%_25%] will-change-transform"
                  >
                    <Image
                      src={hero.src}
                      alt={`${item.name}: ${hero.label}`}
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1280px) 620px, (min-width: 1024px) 52vw, calc(100vw - 40px)"
                      className="object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.03]"
                    />
                  </div>

                  {/* Soft bottom scrim + floating open cue (fades smoothly during wipes) */}
                  <span
                    ref={(node) => {
                      badgeRefs.current[i] = node;
                    }}
                    aria-hidden
                    style={{ opacity: i === 0 ? 1 : 0 }}
                    className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  >
                    <span className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_top,rgb(13_13_12/0.52),transparent)]" />
                    <span className="absolute bottom-3.5 right-3.5 flex items-center gap-2 sm:bottom-4 sm:right-4">
                      <span className="pill translate-y-1 rounded-full bg-ink/70 px-3 py-1.5 text-[0.75rem] font-medium text-bone opacity-0 backdrop-blur-md transition-all duration-300 ease-out-expo group-hover/card:translate-y-0 group-hover/card:opacity-100">
                        Open case
                      </span>
                      <span className="pill-signal grid size-10 place-items-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/card:-translate-y-0.5 group-hover/card:scale-110">
                        <ArrowRight size={17} />
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Delicate kissing-corner seam dot tracking the diagonal split */}
            <span
              ref={seamRef}
              aria-hidden
              className="pointer-events-none absolute z-30 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal opacity-0 shadow-[0_0_0_5px_rgb(255_90_31/0.22),0_0_18px_rgb(255_90_31/0.8)] transition-opacity duration-200"
            />
          </div>
        </div>

        {/* Bottom editorial metadata: synchronized hairline sweep + masked word cascade */}
        <div className="relative mt-6 border-t border-line pt-5">
          <span
            ref={ruleRef}
            aria-hidden
            className="pointer-events-none absolute -top-px left-0 h-[1.5px] w-full origin-left rounded-full bg-[linear-gradient(90deg,transparent,var(--color-signal)_45%,var(--color-signal-soft)_75%,transparent)] opacity-0"
            style={{ transform: "scaleX(0)" }}
          />

          <div className="min-h-[6rem] sm:min-h-[5.5rem]">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={current.id}
                custom={dir}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <h3 className="flex flex-wrap gap-x-[0.26em] text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.045em] text-bone sm:text-[2.25rem]">
                  {current.name.split(" ").map((word, wi) => (
                    <span key={`${current.id}-${wi}`} className="inline-flex overflow-hidden py-[0.04em]">
                      <motion.span
                        custom={dir}
                        variants={wordVariants}
                        transition={{
                          duration: 0.34,
                          delay: wi * 0.032,
                          ease: easeExpo,
                        }}
                        className="inline-block origin-bottom-left"
                      >
                        {word}
                      </motion.span>
                    </span>
                  ))}
                </h3>

                <div className="mt-2 overflow-hidden">
                  <motion.p
                    custom={dir}
                    variants={lineVariants}
                    transition={{
                      duration: 0.34,
                      delay: 0.06,
                      ease: easeExpo,
                    }}
                    className="max-w-[48ch] text-[0.9375rem] leading-relaxed text-mute sm:text-[1rem]"
                  >
                    {current.teaser}
                  </motion.p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Core tech stack pill marquee with vintage faded sides & staggered pill arrival */}
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <TechMarquee
                key={current.id}
                stack={current.stack}
                label={`${current.name} core tech stack`}
                animateIn
                direction={dir}
              />
            </AnimatePresence>
            <div className="flex justify-end sm:shrink-0">
              <LiquidButton
                href={`/works/${current.slug}`}
                variant="ghost"
                size="sm"
                onClick={() => haptic(8)}
                aria-label={`View ${current.name} case study`}
                className="text-bone/85"
              >
                <span>View project</span>
                <ArrowRight size={15} />
              </LiquidButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Clean reduced-motion fallback: static vertical showcase, zero scroll pinning. */
function StaticWorkList({ onOpen }: { onOpen: (item: Work) => void }) {
  return (
    <div className="space-y-16">
      {selectedWork.map((item) => {
        const hero = heroShot(item);
        return (
          <article key={item.id} className="space-y-4">
            <button
              type="button"
              onClick={() => {
                haptic(8);
                onOpen(item);
              }}
              aria-label={`Explore ${item.name}`}
              aria-haspopup="dialog"
              className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line-strong bg-ink-2"
            >
              <Image
                src={hero.src}
                alt={`${item.name}: ${hero.label}`}
                fill
                sizes="(min-width: 1280px) 620px, (min-width: 1024px) 52vw, calc(100vw - 40px)"
                className="object-cover"
              />
            </button>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[0.8125rem] text-mute">
                {item.kind}
                {item.featured && <span className="ml-2 text-signal">Featured</span>}
              </p>
              <span className="text-[0.8125rem] text-dim">{item.timeline}</span>
            </div>
            <h3 className="text-[1.75rem] font-semibold leading-[1.04] tracking-[-0.045em] text-bone">
              {item.name}
            </h3>
            <p className="max-w-[48ch] text-[0.9375rem] leading-relaxed text-mute">
              {item.teaser}
            </p>
            <div className="flex flex-col gap-3">
              <TechMarquee
                stack={item.stack}
                label={`${item.name} core tech stack`}
              />
              <div className="flex justify-end">
                <LiquidButton
                  href={`/works/${item.slug}`}
                  variant="ghost"
                  size="sm"
                  onClick={() => haptic(8)}
                  aria-label={`View ${item.name} case study`}
                >
                  <span>View project</span>
                  <ArrowRight size={15} />
                </LiquidButton>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const desktopQuery = "(min-width: 1024px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(desktopQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
}

const noop = () => () => {};

function WorkSheet({ item, onClose }: { item: Work | null; onClose: () => void }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const desktop = useIsDesktop();
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus({ preventScroll: true });
    };
  }, [item, onClose]);

  const hidden = desktop || reduce ? { opacity: 0, y: 24, scale: 0.98 } : { y: "100%" };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {item && (
        <div key={item.id} className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-8">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.75rem] border border-line-strong bg-ink-2 lg:max-h-[88dvh] lg:rounded-[1.75rem]"
            initial={hidden}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={hidden}
            transition={{ type: "spring", stiffness: 340, damping: 36, mass: 0.9 }}
            drag={desktop ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 650) onClose();
            }}
          >
            <div
              className="flex shrink-0 touch-none items-center justify-between px-5 pb-3 pt-3 lg:px-7 lg:pt-5"
              onPointerDown={(e) => !desktop && drag.start(e)}
            >
              <span className="label">
                {item.kind} · {item.timeline}
              </span>
              <span aria-hidden className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-line-strong lg:hidden" />
              <LiquidButton
                ref={closeRef}
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Close project"
                className="text-bone/80"
              >
                <Close size={16} />
              </LiquidButton>
            </div>

            <div className="no-scrollbar overflow-y-auto overscroll-contain pb-4">
              <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-px-5 px-5 lg:scroll-px-7 lg:px-7">
                {[item.cover, ...item.shots].map((s, i) => (
                  <motion.figure
                    key={s.src}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-[88%] shrink-0 snap-start"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-ink">
                      <Image src={s.src} alt={s.label} fill sizes="(min-width: 1024px) 560px, 88vw" className="object-cover" />
                    </div>
                    <figcaption className="label mt-2 text-dim">{s.label}</figcaption>
                  </motion.figure>
                ))}
              </div>

              <div className="px-5 pt-6 lg:px-7">
                <h2 id="sheet-title" className="text-[2rem] font-semibold leading-[1.02] tracking-[-0.04em]">
                  {item.name}
                </h2>
                {item.client && <p className="mt-2 text-mute">for {item.client}</p>}

                <dl className="mt-7 space-y-6">
                  <Chapter title="The problem" body={item.problem} />
                  <Chapter title="What I built" body={item.built} />
                  {item.result && <Chapter title="Where it landed" body={item.result} />}
                </dl>

                <ul className="mt-7 flex flex-wrap gap-2">
                  {item.stack.map((s) => (
                    <li key={s}>
                      <LiquidButton
                        variant="secondary"
                        size="sm"
                        className="min-h-8 gap-1.5 px-3 py-1.5 text-[0.75rem]"
                      >
                        <TechIcon name={s} size={13} />
                        <span>{s}</span>
                      </LiquidButton>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-line bg-ink-2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:px-7 lg:pb-5">
              {item.liveUrl ? (
                <LiquidButton
                  href={item.liveUrl}
                  variant="primary"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <span>Visit live site</span>
                  <ArrowUpRight size={16} strokeWidth={2} />
                </LiquidButton>
              ) : (
                <LiquidButton
                  href={contact.whatsapp}
                  variant="primary"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <WhatsApp size={17} />
                  <span>Ask for a walkthrough</span>
                </LiquidButton>
              )}
              {item.codeUrl && (
                <LiquidButton
                  href={item.codeUrl}
                  variant="secondary"
                  size="icon"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.name} source on GitHub`}
                  className="size-[3.375rem]"
                >
                  <GitHub size={19} />
                </LiquidButton>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Chapter({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
      <dt className="label pt-1 text-signal">{title}</dt>
      <dd className="text-[0.9875rem] leading-relaxed text-bone/80">{body}</dd>
    </div>
  );
}
