"use client";

import Image from "next/image";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { layers, profile } from "@/content/profile";
import { setActiveCard } from "@/lib/activeCard";
import { Contactless } from "./icons";
import { OfficeLanyardCard, type LanyardControl } from "./OfficeLanyardCard";
import { TechIcon } from "./techIcons";

// Exact pixel dimensions & measured eye-bridge anchors for the face-locked match-cut.
const STUDIO = { w: 1024, h: 576, eyeX: 0.578, eyeY: 0.335, headH: 230 } as const;
const CUTOUT = { w: 760, h: 787, eyeX: 0.482, eyeY: 0.202, headH: 346 } as const;

const RUNWAY_SVH = 540;
const TICK_COUNT = 52;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smoothly blends bone (#ece8df) into signal (#ff5a1f) with zero hard color snap. */
function blendBoneSignal(t: number, alpha = 1) {
  const r = Math.round(lerp(236, 255, t));
  const g = Math.round(lerp(232, 90, t));
  const b = Math.round(lerp(223, 31, t));
  return `rgb(${r} ${g} ${b} / ${alpha.toFixed(3)})`;
}

type Rect = { left: number; top: number; width: number; height: number };

function cardFaceMetrics(w: number, h: number) {
  const cLeft = w * 0.32;
  const cTop = -h * 0.24;
  const cW = w * 0.68;
  const cH = h * 1.24;
  const s = Math.min(cW / CUTOUT.w, cH / CUTOUT.h) * 1.04;
  const cutW = CUTOUT.w * s;
  const cutH = CUTOUT.h * s;
  const cutLeft = cLeft + (cW - cutW) / 2;
  const cutTop = cTop + cH - cutH;
  return {
    eyeX: cutLeft + CUTOUT.eyeX * cutW,
    eyeY: cutTop + CUTOUT.eyeY * cutH,
    headH: CUTOUT.headH * s,
  };
}

/** Tasteful monochrome micro-visuals rendered beneath each pillar (no category tags or numbers). */
function LayerAccent({
  id,
  toggleThumbRef,
  flowLineRef,
}: {
  id: string;
  toggleThumbRef?: (node: HTMLSpanElement | null) => void;
  flowLineRef?: (node: HTMLSpanElement | null) => void;
}) {
  switch (id) {
    case "ownership":
      return (
        <div className="relative mt-5 inline-flex items-center gap-3" aria-hidden>
          <span className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-bone/15" />
          <span
            ref={flowLineRef}
            className="absolute inset-x-3 top-1/2 h-px origin-left -translate-y-1/2 bg-signal"
            style={{ transform: flowLineRef ? "scaleX(0)" : "scaleX(1)" }}
          />
          {["Plan", "Build", "Ship", "Support"].map((step) => (
            <span
              key={step}
              className="pill relative rounded-full bg-ink/85 px-2.5 py-1 text-[0.6875rem] font-medium text-bone/85 backdrop-blur-sm"
            >
              {step}
            </span>
          ))}
        </div>
      );
    case "stacks":
      return (
        <div className="mt-5 flex items-center gap-2" aria-hidden>
          {["TypeScript", "Next.js", "Node.js", "PostgreSQL"].map((tech) => (
            <span
              key={tech}
              className="pill grid size-8 place-items-center rounded-full text-bone/85"
            >
              <TechIcon name={tech} size={14} />
            </span>
          ))}
          <span className="ml-1.5 text-[0.75rem] text-mute">+ whatever the build needs</span>
        </div>
      );
    case "reliability":
      return (
        <div className="mt-5 flex items-center gap-3" aria-hidden>
          <span className="pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.6875rem] font-medium text-bone/85">
            <span className="size-1.5 rounded-full bg-signal" />
            Idempotent &amp; tested
          </span>
          <span className="flex items-end gap-1">
            {[6, 10, 14, 12].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-bone/55"
                style={{ height: `${h}px` }}
              />
            ))}
          </span>
        </div>
      );
    case "ai":
      return (
        <div className="mt-5 flex items-center gap-2.5" aria-hidden>
          <span className="pill rounded-full px-2.5 py-1 text-[0.6875rem] text-bone/70">
            AI draft
          </span>
          <span className="flex items-center">
            <span className="h-px w-4 bg-bone/25" />
            <span className="size-1.5 rounded-full bg-signal" />
            <span className="h-px w-4 bg-signal/70" />
          </span>
          <span className="pill-signal rounded-full px-2.5 py-1 text-[0.6875rem] font-medium">
            Human-verified
          </span>
        </div>
      );
    case "business":
      return (
        <div className="mt-5 flex flex-wrap items-center gap-2.5" aria-hidden>
          {["Problem", "Workflow", "Architecture"].map((step, i) => (
            <span key={step} className="inline-flex items-center gap-2.5 text-[0.75rem] text-bone/75">
              {i > 0 && <span className="h-px w-3.5 bg-signal/70" />}
              <span>{step}</span>
            </span>
          ))}
        </div>
      );
    case "automation":
      return (
        <div className="pill mt-5 inline-flex items-center gap-3 rounded-full p-1 pr-3.5" aria-hidden>
          <span className="pill-signal relative flex h-5 w-10 items-center rounded-full p-0.5">
            <span
              ref={toggleThumbRef}
              className="pill-dark block size-4 rounded-full will-change-transform"
              style={{ transform: toggleThumbRef ? "translateX(0px)" : "translateX(20px)" }}
            />
          </span>
          <span className="text-[0.6875rem] font-medium text-bone/85">
            Safe processes automated
          </span>
        </div>
      );
    default:
      return null;
  }
}

/**
 * Full-viewport cinematic takeover for "What you get":
 * - Smoothly lifts and expands the actual HD IdentityCard from its live rect.
 * - Crossfades eye-to-eye into the studio portrait with warm all-side vintage vignettes.
 * - Features a strictly monotonic graduated vernier dial rail (zero snapping/bumping),
 *   a glowing traveling signal pointer, smooth Gaussian depth focus, and clean tagless headlines.
 */
export function WhatYouGetTakeover() {
  const reduce = useReducedMotion();
  return reduce ? <StaticWhatYouGet /> : <AnimatedWhatYouGet />;
}

function AnimatedWhatYouGet() {
  const runwayRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardCloneRef = useRef<HTMLDivElement>(null);
  const studioImgRef = useRef<HTMLImageElement>(null);
  const studioWrapRef = useRef<HTMLDivElement>(null);
  const zoomLayerRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const railWrapRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const listTrackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const bodyRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const accentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flowLineRef = useRef<HTMLSpanElement | null>(null);
  const toggleThumbRef = useRef<HTMLSpanElement | null>(null);
  const lanyardWrapRef = useRef<HTMLDivElement>(null);
  const whiteWashRef = useRef<HTMLDivElement>(null);
  const lanyardCtrlRef = useRef<LanyardControl>({
    drop: 0,
    zoom: 0,
    contentFade: 1,
    strapFade: 1,
    active: false,
  });

  const hijackedRef = useRef(false);
  const lastLiveRectRef = useRef<Rect>({ left: 60, top: 220, width: 380, height: 240 });
  const layoutRef = useRef({
    vw: 1280,
    vh: 800,
    eyeX: 782,
    eyeY: 268,
    studioHeadH: 370,
    isMobile: false,
  });

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start end", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    mass: 0.25,
  });

  const setOriginalHidden = useCallback((hide: boolean, fadeChrome: number) => {
    const card = document.querySelector<HTMLElement>("[data-identity-card]");
    if (card) {
      card.style.visibility = hide ? "hidden" : "";
    }
    const chrome = document.querySelectorAll<HTMLElement>("[data-sidebar-chrome]");
    chrome.forEach((el) => {
      el.style.opacity = fadeChrome >= 0.995 ? "" : fadeChrome.toFixed(3);
      el.style.pointerEvents = fadeChrome < 0.15 ? "none" : "";
    });
  }, []);

  const getLiveCardRect = useCallback((): Rect => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw >= 1024) {
      const card = document.querySelector<HTMLElement>("[data-identity-card]");
      if (card) {
        const r = card.getBoundingClientRect();
        if (r.width > 80 && r.bottom > -vh * 0.5 && r.top < vh * 1.5) {
          lastLiveRectRef.current = {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          };
          return lastLiveRectRef.current;
        }
      }
      return lastLiveRectRef.current;
    }
    const w = Math.min(vw * 0.88, 380);
    const h = w / 1.586;
    return {
      left: (vw - w) / 2,
      top: (vh - h) / 2 - vh * 0.04,
      width: w,
      height: h,
    };
  }, []);

  const applyFrame = useCallback(
    (raw: number) => {
      const p = clamp01(raw);
      const rawScroll = scrollYProgress.get();
      const l = layoutRef.current;
      const overlay = overlayRef.current;
      if (!overlay) return;

      const START_P = 0.03;
      if (p > 0.005 && p < 0.96 && !l.isMobile) {
        setActiveCard(0);
      }

      const active =
        p > START_P &&
        p < 0.994 &&
        !(rawScroll <= START_P && p < START_P + 0.025);

      if (!active) {
        if (hijackedRef.current) {
          hijackedRef.current = false;
          setOriginalHidden(false, 1);
        }
        overlay.style.visibility = "hidden";
        overlay.style.opacity = "0";
        overlay.style.pointerEvents = "none";
        return;
      }

      hijackedRef.current = true;
      const start = getLiveCardRect();

      const expand = smoothstep(range(p, START_P, 0.2));
      const chromeAlpha = 1 - smoothstep(range(p, START_P, START_P + 0.07));
      if (!l.isMobile) {
        setOriginalHidden(p < 0.94, chromeAlpha);
      }

      const swap = smoothstep(range(p, 0.17, 0.28));
      const vig = smoothstep(range(p, 0.13, 0.3));
      const read = range(p, 0.25, 0.68);
      const zoom = 1 + swap * 0.015 + smoothstep(read) * 0.16;

      // After "What you get" finishes, drop the Techwitpro lanyard card RIGHT OVER the studio portrait!
      // Smooth continuous descent from above the top edge (0.61 -> 0.77), brief hanging beat (0.77 -> 0.82), then zoom.
      const lanyardShow = p > 0.59 && p < 0.992;
      const lanyardDrop = smoothstep(range(p, 0.61, 0.77));
      const strapFade = 1 - smoothstep(range(p, 0.82, 0.88));
      const contentFade = 1 - smoothstep(range(p, 0.83, 0.89));
      const cardZoom = smoothstep(range(p, 0.82, 0.98));
      const whiteWash = smoothstep(range(p, 0.94, 0.995));

      // Keep fixed white overlay solidly ON until WorkLifeTransition's white canvas fully covers the screen
      // (eliminates any black flash OR studio-photo blink when entering #path, even on fast scroll!).
      const runway = runwayRef.current;
      const runwayBottom = runway ? runway.getBoundingClientRect().bottom : 0;
      const pastBottom = runway ? runwayBottom <= l.vh + 2 : p >= 0.999;

      // Once real scroll position approaches #path (rawScroll >= 0.94), force studio photo & lanyard OFF
      // permanently for the rest of the transition so the lagged spring can NEVER blink the photo over #path!
      const leavingToPath = rawScroll >= 0.94 || pastBottom;
      const effectiveWhite = leavingToPath ? 1 : whiteWash;

      overlay.style.visibility = pastBottom ? "hidden" : "visible";
      overlay.style.opacity = (
        l.isMobile ? smoothstep(range(p, START_P, START_P + 0.05)) : 1
      ).toFixed(3);
      overlay.style.pointerEvents = "none";

      lanyardCtrlRef.current = {
        drop: lanyardDrop,
        zoom: cardZoom,
        contentFade,
        strapFade,
        active: lanyardShow && !leavingToPath,
      };

      if (lanyardWrapRef.current) {
        const showLanyard = lanyardShow && !leavingToPath && effectiveWhite < 0.99;
        lanyardWrapRef.current.style.visibility = showLanyard ? "visible" : "hidden";
        lanyardWrapRef.current.style.opacity = showLanyard ? "1" : "0";
        lanyardWrapRef.current.style.pointerEvents =
          showLanyard && cardZoom < 0.04 ? "auto" : "none";
      }

      if (whiteWashRef.current) {
        whiteWashRef.current.style.opacity = effectiveWhite.toFixed(3);
      }

      if (backdropRef.current) {
        backdropRef.current.style.opacity = smoothstep(range(p, START_P, 0.2)).toFixed(3);
      }

      if (cardCloneRef.current) {
        const baseFace = cardFaceMetrics(start.width, start.height);
        const matchScale = Math.max(1, l.studioHeadH / Math.max(1, baseFace.headH));
        const hdW = start.width * matchScale;
        const hdH = start.height * matchScale;
        const hdFace = cardFaceMetrics(hdW, hdH);
        const s = lerp(1 / matchScale, 1, expand);

        const dip = l.isMobile ? 0 : Math.sin(expand * Math.PI) * 30;
        const startEyeX = start.left + baseFace.eyeX;
        const startEyeY = start.top + baseFace.eyeY;
        const curEyeX = lerp(startEyeX, l.eyeX, expand);
        const curEyeY = lerp(startEyeY, l.eyeY, expand) + dip;

        const tx = curEyeX - hdFace.eyeX * s;
        let ty = curEyeY - hdFace.eyeY * s;

        const hairProtrusion = hdH * 0.24 * s;
        const safeMargin = lerp(18, 0, swap);
        const minTy = hairProtrusion + safeMargin;
        if (ty < minTy) {
          ty = lerp(minTy, ty, swap);
        }

        cardCloneRef.current.style.width = `${hdW.toFixed(1)}px`;
        cardCloneRef.current.style.height = `${hdH.toFixed(1)}px`;
        cardCloneRef.current.style.transformOrigin = "0 0";
        cardCloneRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
        cardCloneRef.current.style.opacity = (1 - swap).toFixed(3);
        cardCloneRef.current.style.visibility = swap >= 0.995 ? "hidden" : "visible";
      }

      if (studioWrapRef.current) {
        studioWrapRef.current.style.opacity = leavingToPath ? "0" : swap.toFixed(3);
        studioWrapRef.current.style.visibility =
          leavingToPath || effectiveWhite >= 0.99 ? "hidden" : "visible";
      }

      if (zoomLayerRef.current) {
        zoomLayerRef.current.style.transformOrigin = `${l.eyeX.toFixed(1)}px ${l.eyeY.toFixed(1)}px`;
        zoomLayerRef.current.style.transform = `scale(${zoom.toFixed(4)})`;
        zoomLayerRef.current.style.visibility =
          leavingToPath || effectiveWhite >= 0.99 ? "hidden" : "visible";
      }

      if (vignetteRef.current) {
        vignetteRef.current.style.opacity = leavingToPath ? "0" : vig.toFixed(3);
        vignetteRef.current.style.visibility =
          leavingToPath || effectiveWhite >= 0.99 ? "hidden" : "visible";
      }

      const listAlpha = smoothstep(range(p, 0.23, 0.31)) * (1 - smoothstep(range(p, 0.65, 0.72)));
      if (railWrapRef.current) {
        railWrapRef.current.style.opacity = listAlpha.toFixed(3);
        railWrapRef.current.style.visibility = listAlpha <= 0.005 ? "hidden" : "visible";
      }

      // Calm, minimal right-aligned ruler wave with smooth bone → signal orange focus glow.
      const railPos = 0.1 + read * 0.8;
      for (let t = 0; t < TICK_COUNT; t++) {
        const tick = tickRefs.current[t];
        if (!tick) continue;
        const pos = t / (TICK_COUNT - 1);
        const d = pos - railPos;
        const g = Math.exp(-(d * d) / (2 * 0.085 * 0.085));
        const width = 8 + g * 14;
        const alpha = 0.14 + g * 0.82;
        tick.style.width = `${width.toFixed(1)}px`;
        tick.style.backgroundColor = blendBoneSignal(smoothstep(clamp01((g - 0.15) / 0.7)), alpha);
        tick.style.opacity = "1";
      }

      // Smooth scroll track & continuous optical depth focus on every item.
      const track = listTrackRef.current;
      if (track) {
        const trackH = track.scrollHeight;
        const focusLineY = l.isMobile ? l.vh * 0.62 : l.vh * 0.48;
        const startY = l.vh * 0.78;
        const lastOffset = Math.max(0, trackH - 180);
        const endY = focusLineY - lastOffset - 60;
        const curY = startY + (endY - startY) * read;

        track.style.opacity = listAlpha.toFixed(3);
        track.style.visibility = listAlpha <= 0.005 ? "hidden" : "visible";
        track.style.transform = `translate3d(0, ${curY.toFixed(1)}px, 0)`;

        const count = layers.length;
        for (let i = 0; i < count; i++) {
          const item = itemRefs.current[i];
          if (!item) continue;
          const center = curY + item.offsetTop + Math.min(72, item.offsetHeight * 0.36);
          const dist = (center - focusLineY) / Math.max(1, l.vh * 0.22);
          const focus = Math.exp(-(dist * dist) / 2);

          // Gentle arc glide: active item nudges forward right into the light, others tuck back softly.
          const alpha = 0.16 + focus * 0.84;
          const scale = 0.91 + focus * 0.09;
          const shiftX = (1 - focus) * -14;

          item.style.opacity = alpha.toFixed(3);
          item.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;

          const title = titleRefs.current[i];
          if (title) {
            title.style.color = blendBoneSignal(0, 0.52 + focus * 0.48);
            title.style.textShadow =
              focus > 0.55
                ? `0 0 32px rgb(255 90 31 / ${((focus - 0.55) * 0.4).toFixed(3)})`
                : "none";
          }

          const body = bodyRefs.current[i];
          if (body) {
            body.style.opacity = (0.45 + focus * 0.55).toFixed(3);
          }

          const accent = accentRefs.current[i];
          if (accent) {
            const accentAlpha = smoothstep(clamp01((focus - 0.28) / 0.58));
            accent.style.opacity = accentAlpha.toFixed(3);
            accent.style.transform = `translate3d(0, ${((1 - accentAlpha) * 10).toFixed(1)}px, 0)`;

            // Micro-interactions driven directly by item focus.
            if (layers[i].id === "ownership" && flowLineRef.current) {
              flowLineRef.current.style.transform = `scaleX(${accentAlpha.toFixed(3)})`;
            }
            if (layers[i].id === "automation" && toggleThumbRef.current) {
              toggleThumbRef.current.style.transform = `translateX(${(accentAlpha * 20).toFixed(1)}px)`;
            }
          }
        }
      }
    },
    [getLiveCardRect, scrollYProgress, setOriginalHidden],
  );

  const measureAndPlace = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 1024;

    const studioScale = Math.max(vw / STUDIO.w, vh / STUDIO.h) * 1.03;
    const studioW = STUDIO.w * studioScale;
    const studioH = STUDIO.h * studioScale;

    const desiredEyeX = isMobile ? vw * 0.54 : Math.min(vw * 0.68, Math.max(vw * 0.61, vw - 440));
    const desiredEyeY = isMobile ? vh * 0.27 : vh * 0.34;

    const studioLeft = Math.min(0, Math.max(vw - studioW, desiredEyeX - STUDIO.eyeX * studioW));
    const studioTop = Math.min(0, Math.max(vh - studioH, desiredEyeY - STUDIO.eyeY * studioH));

    const eyeX = studioLeft + STUDIO.eyeX * studioW;
    const eyeY = studioTop + STUDIO.eyeY * studioH;

    layoutRef.current = {
      vw,
      vh,
      eyeX,
      eyeY,
      studioHeadH: STUDIO.headH * studioScale,
      isMobile,
    };

    if (studioImgRef.current) {
      studioImgRef.current.style.width = `${studioW.toFixed(1)}px`;
      studioImgRef.current.style.height = `${studioH.toFixed(1)}px`;
      studioImgRef.current.style.left = `${studioLeft.toFixed(1)}px`;
      studioImgRef.current.style.top = `${studioTop.toFixed(1)}px`;
    }

    applyFrame(smoothProgress.get());
  }, [applyFrame, smoothProgress]);

  useEffect(() => {
    measureAndPlace();
    window.addEventListener("resize", measureAndPlace, { passive: true });
    return () => {
      window.removeEventListener("resize", measureAndPlace);
      setOriginalHidden(false, 1);
    };
  }, [measureAndPlace, setOriginalHidden]);

  useMotionValueEvent(smoothProgress, "change", applyFrame);
  useMotionValueEvent(scrollYProgress, "change", () => {
    applyFrame(smoothProgress.get());
  });

  return (
    <section
      id="stack"
      ref={runwayRef}
      aria-labelledby="stack-title"
      className="relative w-full scroll-mt-0"
      style={{ height: `${RUNWAY_SVH}svh` }}
    >
      {/* Solid white bottom floor so fast scrolling into #path can NEVER flash black */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[120svh] bg-[#f9f8f5]"
      />

      {/* Screen-reader accessible content */}
      <div className="sr-only">
        <h2 id="stack-title">What you get when you hire me</h2>
        <ol>
          {layers.map((layer) => (
            <li key={layer.id}>
              <h3>{layer.name}</h3>
              <p>{layer.line}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Fixed full-viewport stage taking over seamlessly from the real IdentityCard */}
      <div
        ref={overlayRef}
        aria-hidden
        className="fixed inset-0 z-30 overflow-hidden"
        style={{ visibility: "hidden", opacity: 0, pointerEvents: "none" }}
      >
        <div ref={backdropRef} className="absolute inset-0 bg-ink opacity-0" />

        {/* Face-locked zoom wrapper containing both studio photo AND full HD IdentityCard */}
        <div ref={zoomLayerRef} className="absolute inset-0">
          <div ref={studioWrapRef} className="absolute inset-0 opacity-0">
            <Image
              ref={studioImgRef}
              src="/img/portrait-studio.jpg"
              alt=""
              width={STUDIO.w}
              height={STUDIO.h}
              quality={95}
              sizes="100vw"
              className="pointer-events-none absolute max-w-none select-none"
            />
          </div>

          <div
            ref={cardCloneRef}
            className="@container pointer-events-none absolute left-0 top-0"
          >
            <div className="absolute inset-0 overflow-hidden rounded-[5cqw] bg-[linear-gradient(150deg,#22211d_0%,#141412_46%,#0b0b0a_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_1px_rgb(255_255_255/0.05)]">
              <div className="absolute -right-[10%] -top-[30%] aspect-square w-[70%] rounded-full bg-signal/25 blur-[12cqw]" />
              <div className="absolute inset-0 opacity-[0.35] [background-image:repeating-linear-gradient(90deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_4cqw)]" />
            </div>

            <div className="absolute -top-[24%] bottom-0 right-0 w-[68%] [clip-path:inset(0_0_0_0_round_0_0_5cqw_0)] [mask-image:linear-gradient(to_right,transparent_8%,#000_42%)]">
              <Image
                src="/img/portrait.webp"
                alt=""
                fill
                quality={95}
                sizes="100vw"
                className="origin-bottom scale-[1.04] object-contain object-bottom"
              />
            </div>

            <div className="absolute left-[6.5cqw] top-[6cqw] flex items-center gap-[2cqw] text-[2.7cqw] text-bone/70">
              <Contactless className="size-[5.5cqw] text-signal" strokeWidth={1.8} />
            </div>
            <p className="absolute left-[6.5cqw] top-[13.5cqw] text-[2.7cqw] text-bone/35">
              {profile.city}, {profile.country}
            </p>

            <div className="absolute bottom-[6cqw] left-[6.5cqw]">
              <p className="text-[10.5cqw] font-semibold leading-[0.84] tracking-[-0.055em] text-bone">
                {profile.firstName}
                <br />
                {profile.lastName}
                <span className="text-signal">.</span>
              </p>
              <p className="mt-[3cqw] text-[3cqw] text-bone/55">
                {profile.role}
              </p>
            </div>
          </div>
        </div>

        {/* All-side warm vintage vignette + readable left editorial scrim */}
        <div ref={vignetteRef} className="pointer-events-none absolute inset-0 opacity-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_76%_at_62%_42%,transparent_18%,rgb(13_10_8/0.55)_66%,rgb(10_9_8/0.94)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(13_13_12/0.96)_0%,rgb(13_13_12/0.86)_34%,rgb(13_13_12/0.35)_58%,transparent_80%)] max-lg:bg-[linear-gradient(180deg,rgb(13_13_12/0.25)_0%,rgb(13_13_12/0.72)_42%,rgb(13_13_12/0.96)_86%)]" />
          <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,var(--color-ink),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(to_top,var(--color-ink),transparent)]" />
          <div className="absolute inset-0 bg-[#3a1f0d]/15 mix-blend-soft-light" />
        </div>

        {/* Precision graduated dial rail + tagless scrolling editorial showcase */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[78rem] items-stretch px-5 sm:px-8">
          {/* Simple right-aligned monochrome tick scale matching the inspiration */}
          <div
            ref={railWrapRef}
            className="relative my-[13svh] flex w-7 shrink-0 flex-col items-end justify-between opacity-0 sm:w-8"
          >
            {Array.from({ length: TICK_COUNT }, (_, t) => (
              <span
                key={t}
                ref={(node) => {
                  tickRefs.current[t] = node;
                }}
                className="block h-px rounded-full bg-bone"
                style={{ width: "8px", opacity: 0.14 }}
              />
            ))}
          </div>

          {/* Scrolling items column with top/bottom atmospheric mask */}
          <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_86%,transparent_100%)]">
            <div
              ref={listTrackRef}
              className="max-w-[32rem] pl-3 opacity-0 will-change-[transform,opacity] sm:pl-7"
              style={{ transform: "translate3d(0, 78vh, 0)" }}
            >
              <div className="mb-16">
                <p className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-signal">
                  What you get
                </p>
                <p className="mt-3 text-[2rem] font-semibold leading-[1.03] tracking-[-0.045em] text-bone sm:text-[2.75rem]">
                  Built to hold up{" "}
                  <span className="font-serif font-normal italic text-signal">
                    after launch.
                  </span>
                </p>
              </div>

              <ol className="space-y-16 pb-20">
                {layers.map((layer, i) => (
                  <li
                    key={layer.id}
                    ref={(node) => {
                      itemRefs.current[i] = node;
                    }}
                    className="origin-left will-change-[transform,opacity]"
                    style={{ opacity: i === 0 ? 1 : 0.18 }}
                  >
                    <h3
                      ref={(node) => {
                        titleRefs.current[i] = node;
                      }}
                      className="text-[1.9375rem] font-medium leading-[1.05] tracking-[-0.04em] text-bone sm:text-[2.5rem]"
                    >
                      {layer.name}
                    </h3>
                    <p
                      ref={(node) => {
                        bodyRefs.current[i] = node;
                      }}
                      className="mt-3 max-w-[39ch] text-[0.96875rem] leading-relaxed text-bone/75 sm:text-[1.03125rem]"
                    >
                      {layer.line}
                    </p>

                    <div
                      ref={(node) => {
                        accentRefs.current[i] = node;
                      }}
                      className="will-change-[transform,opacity]"
                      style={{ opacity: 0 }}
                    >
                      <LayerAccent
                        id={layer.id}
                        flowLineRef={
                          layer.id === "ownership"
                            ? (node) => {
                                flowLineRef.current = node;
                              }
                            : undefined
                        }
                        toggleThumbRef={
                          layer.id === "automation"
                            ? (node) => {
                                toggleThumbRef.current = node;
                              }
                            : undefined
                        }
                      />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Office ID card drops smoothly RIGHT OVER the warm studio portrait background */}
        <div
          ref={lanyardWrapRef}
          className="pointer-events-none absolute inset-0 z-20 flex justify-center lg:justify-end lg:pr-[8vw]"
          style={{ visibility: "hidden" }}
        >
          <div className="h-full w-full max-w-[28rem]">
            <OfficeLanyardCard controlRef={lanyardCtrlRef} />
          </div>
        </div>

        {/* Pure white card fill wash leading seamlessly into the white folder pause */}
        <div
          ref={whiteWashRef}
          className="pointer-events-none absolute inset-0 z-30 bg-[#f9f8f5] opacity-0"
        />
      </div>
    </section>
  );
}

/** Accessible reduced-motion fallback (clean tagless headlines + micro-accents). */
function StaticWhatYouGet() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="relative overflow-hidden border-y border-line py-24 sm:py-32"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          src="/img/portrait-studio.jpg"
          alt={`Portrait of ${profile.name}`}
          fill
          quality={95}
          sizes="100vw"
          className="object-cover object-[58%_32%] opacity-40"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(13_13_12/0.96)_0%,rgb(13_13_12/0.82)_48%,rgb(13_13_12/0.55)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[78rem] px-5 sm:px-8">
        <div className="max-w-[34rem]">
          <p className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-signal">
            What you get
          </p>
          <h2
            id="stack-title"
            className="mb-12 mt-3 text-[2.25rem] font-semibold leading-[1.02] tracking-[-0.045em] text-bone sm:text-[3rem]"
          >
            Built to hold up{" "}
            <span className="font-serif font-normal italic text-signal">
              after launch.
            </span>
          </h2>
          <ol className="space-y-12">
            {layers.map((layer) => (
              <li key={layer.id}>
                <h3 className="text-[1.75rem] font-medium leading-[1.08] tracking-[-0.035em] text-bone">
                  {layer.name}
                </h3>
                <p className="mt-2 text-[0.96875rem] leading-relaxed text-mute">
                  {layer.line}
                </p>
                <LayerAccent id={layer.id} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
