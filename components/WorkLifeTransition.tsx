"use client";

import Image from "next/image";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { path } from "@/content/profile";
import { Close } from "./icons";

const RUNWAY_SVH = 295;

// React Bits Pro Page Flip inspired physics constants:
const MAX_BEND_RAD = 1.36; // Maximum sheet curvature in radians (~78°)
const SHADOW_STRENGTH = 0.3; // Dynamic Lambertian shading intensity
const CURVE_STRIPS = 8; // Flat sibling strips positioned along exact circular arc (zero nested 3D lag!)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Resting flush inside the right-hand open book board (ZERO floating offsets or card tilt!)
const BOOK_STACK = [
  { x: 0, y: 0, r: 0 },
  { x: 0, y: 0, r: 0 },
  { x: 0, y: 0, r: 0 },
  { x: 0, y: 0, r: 0 },
] as const;

// Clean jagged deckle SVG path simulating a realistic torn paper left edge
const JAGGED_EDGE_PATH =
  "M0,0 L10,0 L10,300 L0,300 L4,284 L1,268 L5,252 L1,236 L4,220 L0,204 L5,188 L1,172 L4,156 L1,140 L5,124 L0,108 L4,92 L1,76 L5,60 L1,44 L4,28 L1,14 Z";

// Final resting desk poses once fanned out side by side
const SPREAD_POSE = [
  { rot: -1.6, y: 8 },
  { rot: 1.0, y: -6 },
  { rot: -0.8, y: 5 },
  { rot: 1.4, y: -4 },
] as const;

// Broken-text fragments for the opening heading — scattered around center, magnetically assemble on scroll!
const KICKER_PIECES = [
  { text: "Experience", dx: -46, dy: -34, rot: -10 },
  { text: "&", dx: 12, dy: -52, rot: 15 },
  { text: "Education", dx: 54, dy: -30, rot: 8 },
] as const;

const TITLE_PIECES = [
  { text: "Where", accent: false, dx: -76, dy: 30, rot: -13 },
  { text: "I've", accent: false, dx: -28, dy: -48, rot: 10 },
  { text: "built", accent: false, dx: 22, dy: 52, rot: -9 },
  { text: "and", accent: true, dx: 48, dy: -40, rot: 12 },
  { text: "learned.", accent: true, dx: 82, dy: 36, rot: -10 },
] as const;

// Staggered cascade of 3 rapid cream interior leaves using exact cylindrical bend math
const FAST_PAGES = [
  { id: "p1", start: 0.25, end: 0.37, tint: "#faf7f1", shade: "#e1d9ca" },
  { id: "p2", start: 0.3, end: 0.42, tint: "#f6f2ea", shade: "#dcd3c3" },
  { id: "p3", start: 0.35, end: 0.47, tint: "#fcfaf5", shade: "#e4ddd0" },
] as const;

type BrandTheme = {
  kicker: string;
  surface: string;
  dot: string;
  roleLabel: string;
  introLabel: string;
  metaLine: string;
  rightDate: string;
};

const BRAND: Record<string, BrandTheme> = {
  techwitpro: {
    kicker: "Experience",
    surface: "bg-[linear-gradient(155deg,#f5f7fc_0%,#e8edf8_100%)]",
    dot: "bg-[#0156f8]",
    roleLabel: "Currently at",
    introLabel: "Timeline:",
    metaLine: "Full-time · Dhaka",
    rightDate: "Present",
  },
  uqidev: {
    kicker: "Experience",
    surface: "bg-[linear-gradient(155deg,#faf8f4_0%,#f1ece2_100%)]",
    dot: "bg-[#e58c0c]",
    roleLabel: "Worked at",
    introLabel: "Period:",
    metaLine: "Remote team",
    rightDate: "2024 – 2025",
  },
  "programming-hero": {
    kicker: "Training",
    surface: "bg-[linear-gradient(155deg,#f8f4fb_0%,#efe9f6_100%)]",
    dot: "bg-[#9333ea]",
    roleLabel: "Completed track at",
    introLabel: "Format:",
    metaLine: "Full-stack web track",
    rightDate: "Coursework",
  },
  study: {
    kicker: "Education",
    surface: "bg-[linear-gradient(155deg,#f2f9f5_0%,#e3f1e9_100%)]",
    dot: "bg-[#007a3d]",
    roleLabel: "Enrolled at",
    introLabel: "Status:",
    metaLine: "Govt. Institute · BTEB",
    rightDate: "Est. 2028",
  },
};

/** Authentic uploaded logos for all four credentials. */
function OrgLogo({ id }: { id: string }) {
  if (id === "techwitpro") {
    return (
      <div className="flex h-8 items-center">
        <Image
          src="/img/techwitpro-logo.png"
          alt="Techwitpro"
          width={558}
          height={66}
          className="h-[20px] w-auto object-contain object-left"
        />
      </div>
    );
  }
  if (id === "uqidev") {
    return (
      <div className="flex h-8 items-center gap-2.5">
        <Image
          src="/img/uqidev-logo.png"
          alt="UQIDEV"
          width={270}
          height={172}
          className="h-[24px] w-auto object-contain"
        />
        <span className="text-[0.88rem] font-extrabold tracking-[-0.025em] text-[#1f1e1c]">
          UQIDEV
        </span>
      </div>
    );
  }
  if (id === "programming-hero") {
    return (
      <div className="flex h-8 items-center gap-2.5">
        <Image
          src="/img/programming-hero-logo.jpg"
          alt="Programming Hero"
          width={447}
          height={447}
          className="size-8 rounded-[8px] object-cover shadow-[0_6px_16px_-6px_rgb(109_40_217/0.55)]"
        />
        <span className="text-[0.76rem] font-bold leading-tight tracking-[-0.02em] text-[#141020]">
          Programming
          <br />
          <span className="text-[#7e22ce]">Hero</span>
        </span>
      </div>
    );
  }
  return (
    <div className="flex h-9 items-center gap-2">
      <Image
        src="/img/bteb-logo.png"
        alt="Bangladesh Technical Education Board"
        width={329}
        height={372}
        className="h-[34px] w-auto shrink-0 object-contain"
      />
      <div className="leading-tight">
        <span className="block text-[0.66rem] font-extrabold uppercase tracking-[0.06em] text-[#006a35]">
          BTEB
        </span>
        <span className="block text-[0.58rem] font-medium text-[#b91c1c]">
          Est. 1954
        </span>
      </div>
    </div>
  );
}

/** Oversized translucent authentic brand mark — zero blur filters for silky transforms. */
function SculpturalMark({ id }: { id: string }) {
  if (id === "techwitpro") {
    return (
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 top-3 w-[195px] -rotate-[12deg] opacity-[0.17] sm:w-[215px]"
      >
        <Image
          src="/img/techwitpro-mark.png"
          alt=""
          width={162}
          height={87}
          className="h-auto w-full object-contain"
        />
      </div>
    );
  }
  if (id === "uqidev") {
    return (
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-2 w-[178px] rotate-[6deg] opacity-[0.14] sm:w-[196px]"
      >
        <Image
          src="/img/uqidev-logo.png"
          alt=""
          width={270}
          height={172}
          className="h-auto w-full object-contain"
        />
      </div>
    );
  }
  if (id === "programming-hero") {
    return (
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-4 w-[148px] rotate-[8deg] opacity-[0.19] sm:w-[162px]"
      >
        <Image
          src="/img/programming-hero-mark.png"
          alt=""
          width={202}
          height={309}
          className="h-auto w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -right-12 -top-6 w-[186px] rotate-[10deg] opacity-[0.18] sm:w-[202px]"
    >
      <Image
        src="/img/bteb-logo.png"
        alt=""
        width={329}
        height={372}
        className="h-auto w-full object-contain"
      />
    </div>
  );
}

type SlotOffset = { dx: number; dy: number; bookScaleX: number; bookScaleY: number };

/**
 * Clean, butter-smooth hardcover book Experience & Education showcase:
 * - React Bits Pro Page Flip physics (bend: 1.36 rad cylindrical arc integrated across 8 flat sibling strips —
 *   ZERO nested preserve-3d lag, true real-time bending curvature & dynamic Lambertian shadow!).
 * - Uploaded cover photo (/img/book-cover.jpg) framed in a tactile hardcover book with spine & ribbon.
 * - All 4 real experience/education sheets smoothly bend, curve with light highlights, and glide out of
 *   the open book into the interactive 4-column spread.
 */
export function WorkLifeTransition() {
  const reduce = useReducedMotion();
  return reduce ? <StaticExperience /> : <AnimatedWorkLife />;
}

function AnimatedWorkLife() {
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookBackStageRef = useRef<HTMLDivElement>(null);
  const bookBackWrapRef = useRef<HTMLDivElement>(null);
  const bookShadowRef = useRef<HTMLDivElement>(null);
  const bookCoverStageRef = useRef<HTMLDivElement>(null);
  const bookCoverWrapRef = useRef<HTMLDivElement>(null);
  const frontCoverRef = useRef<HTMLDivElement>(null);
  const coverShadeRef = useRef<HTMLDivElement>(null);
  const bedShadowRef = useRef<HTMLDivElement>(null);
  const fastPageWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fastStripRefs = useRef<(HTMLDivElement | null)[][]>(
    FAST_PAGES.map(() => []),
  );
  const fastStripShadeRefs = useRef<(HTMLDivElement | null)[][]>(
    FAST_PAGES.map(() => []),
  );
  const veilRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const headingLayerRef = useRef<HTMLDivElement>(null);
  const kickerPieceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const titlePieceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const paperRefs = useRef<(HTMLElement | null)[]>([]);
  const paperSheenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gutterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tornEdgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stubEdgeRef = useRef<HTMLDivElement>(null);

  const slotsRef = useRef<SlotOffset[]>([]);
  const headingSlotRef = useRef({
    naturalCx: 320,
    naturalCy: 180,
    naturalTop: 140,
    isDesktop: true,
  });
  const pageWidthRef = useRef(340);
  const tiltRef = useRef({ rx: 0, ry: 0, targetRx: 0, targetRy: 0 });
  const latestPRef = useRef(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedItem = selectedId ? path.find((p) => p.id === selectedId) ?? null : null;

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 52%", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    mass: 0.28,
  });

  const measureSlots = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const stageR = stage.getBoundingClientRect();
    const bookW = stageR.width >= 640 ? 372 : 308;
    const bookH = Math.round(bookW * (1024 / 807));
    const innerPageW = bookW - 32; // matches left-[18px] right-[14px] EXACTLY!
    const innerPageH = bookH - 20; // matches top-[10px] bottom-[10px] EXACTLY!
    pageWidthRef.current = innerPageW;

    // Exact BOTTOM-LEFT spine corner of the right-hand inner cream page bed
    // (matches transformOrigin: "0% 100%" so the bottom-left stays PINNED while tearing top -> bottom!).
    const bookBL_X = stageR.width * 0.5 - bookW * 0.5 + 18;
    const bookBL_Y = stageR.height * 0.5 + bookH * 0.5 - 10;

    const next: SlotOffset[] = [];
    for (let i = 0; i < path.length; i++) {
      const el = paperRefs.current[i];
      if (!el) {
        next.push({ dx: 0, dy: 0, bookScaleX: 1, bookScaleY: 1 });
        continue;
      }
      let ox = 0;
      let oy = 0;
      let node: HTMLElement | null = el;
      while (node && node !== stage) {
        ox += node.offsetLeft;
        oy += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const elW = el.offsetWidth || 280;
      const elH = el.offsetHeight || 392;
      const slotBL_X = ox;
      const slotBL_Y = oy + elH;

      // Exact flush fit aligned at the bottom-left spine hinge!
      next.push({
        dx: bookBL_X - slotBL_X,
        dy: bookBL_Y - slotBL_Y,
        bookScaleX: innerPageW / elW,
        bookScaleY: innerPageH / elH,
      });
    }
    slotsRef.current = next;

    // Measure heading's exact resting slot inside the fixed viewport overlay
    const hEl = headingRef.current;
    if (hEl) {
      let hx = 0;
      let hy = 0;
      let node: HTMLElement | null = hEl;
      const layer = headingLayerRef.current;
      while (node && node !== layer) {
        hx += node.offsetLeft;
        hy += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const hW = hEl.offsetWidth || 420;
      const hH = hEl.offsetHeight || 84;
      headingSlotRef.current = {
        naturalCx: hx + hW * 0.5,
        naturalCy: hy + hH * 0.5,
        naturalTop: hy,
        isDesktop: stageR.width >= 1024,
      };
    }
  }, []);

  const applyFrame = useCallback((raw: number) => {
    const p = clamp01(raw);
    latestPRef.current = p;

    // Beat 0 (0.00 -> 0.11): BIG broken-text heading assembles ALONE at dead-center on pure white!
    // Beat 1 (0.11 -> 0.23): Closed book enters LARGE & lowers softly onto the table as heading rises up.
    const bookIn = smootherstep(range(p, 0.11, 0.2));
    const tableSettle = smootherstep(range(p, 0.11, 0.24));

    // Beat 2: Front hardcover swings open cleanly along the left spine (0° -> -168°).
    const coverPeek = smootherstep(range(p, 0.18, 0.24));
    const coverOpen = smootherstep(range(p, 0.24, 0.38));
    const coverDeg = -(coverPeek * 14 + coverOpen * 154);

    // Gentle right shift keeps the open spread balanced inside the viewport.
    const bookShiftX =
      lerp(0, 154, coverOpen) * (1 - smootherstep(range(p, 0.58, 0.86)));
    const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
    const shiftX = isMobile ? bookShiftX * 0.16 : bookShiftX;

    // Beat 3: Actual certificates become visible inside the right board as curved leaves cascade past.
    const paperReveal = smoothstep(range(p, 0.28, 0.36));

    // Beat 4: Staggered smooth bending emergence out of the open book into the 4-column spread.
    const emerge = [
      range(p, 0.45, 0.69),
      range(p, 0.51, 0.75),
      range(p, 0.57, 0.81),
      range(p, 0.63, 0.87),
    ];

    const retreat = smootherstep(range(p, 0.68, 0.91));
    const bookGone = retreat >= 0.99;

    // Starts large (1.38x) & slightly high, lowering down softly onto the white desk at 1.0x!
    const bookScale = lerp(1.38, 1, tableSettle) * lerp(1, 0.92, retreat);
    const bookY = lerp(-24, 0, tableSettle) + lerp(0, 44, retreat);
    const dropTiltX = lerp(10, 0, tableSettle);

    const tiltAmt = 1 - smoothstep(range(p, 0.26, 0.4));
    const rx = dropTiltX + tiltRef.current.rx * tiltAmt;
    const ry = tiltRef.current.ry * tiltAmt;
    const bookTransform = `translate3d(${shiftX.toFixed(1)}px, ${bookY.toFixed(1)}px, 0) scale(${bookScale.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

    // Ground shadow tightens & settles as the book lands on the table!
    if (bookShadowRef.current) {
      const shScale = lerp(1.18, 1, tableSettle);
      const shY = lerp(22, 0, tableSettle);
      const shAlpha = lerp(0.14, 0.3, tableSettle);
      bookShadowRef.current.style.transform = `translate3d(0, ${shY.toFixed(1)}px, 0) scale(${shScale.toFixed(3)})`;
      bookShadowRef.current.style.opacity = shAlpha.toFixed(3);
    }

    if (veilRef.current) {
      const veilAlpha = 1 - bookIn;
      veilRef.current.style.opacity = veilAlpha.toFixed(3);
      veilRef.current.style.visibility = veilAlpha > 0.004 ? "visible" : "hidden";
    }

    const retreatAlpha = (1 - retreat).toFixed(3);
    const bookVis = bookIn > 0.004 && !bookGone ? "visible" : "hidden";

    if (bookBackStageRef.current) {
      bookBackStageRef.current.style.opacity = retreatAlpha;
      bookBackStageRef.current.style.visibility = bookVis;
    }
    if (bookBackWrapRef.current) {
      bookBackWrapRef.current.style.transform = bookTransform;
    }

    if (bookCoverStageRef.current) {
      bookCoverStageRef.current.style.opacity = retreatAlpha;
      bookCoverStageRef.current.style.visibility = bookVis;
    }
    if (bookCoverWrapRef.current) {
      bookCoverWrapRef.current.style.transform = bookTransform;
    }

    if (frontCoverRef.current) {
      frontCoverRef.current.style.transform = `rotateY(${coverDeg.toFixed(2)}deg)`;
    }
    if (coverShadeRef.current) {
      coverShadeRef.current.style.opacity = (coverPeek * 0.1 + coverOpen * 0.28).toFixed(3);
    }

    // EXACT cylindrical arc page-flip math (flat sibling strips — 100% lag-free!):
    //   baseAng: 0 -> -PI (right stack to left stack)
    //   totalBend: MAX_BEND_RAD (1.36 rad) * sin(t * PI)
    //   x_k, z_k integrate strip vectors from spine -> fore-edge seamlessly!
    const pageW = pageWidthRef.current;
    const stripW = pageW / CURVE_STRIPS;
    let maxTurnShadow = 0;

    for (let i = 0; i < FAST_PAGES.length; i++) {
      const fp = FAST_PAGES[i];
      const wrap = fastPageWrapRefs.current[i];
      const strips = fastStripRefs.current[i];
      const shades = fastStripShadeRefs.current[i];
      if (!wrap || !strips) continue;

      const t = range(p, fp.start, fp.end);
      const eased = smootherstep(t);
      const appear = smoothstep(range(p, fp.start - 0.03, fp.start + 0.006));
      const vanish = 1 - smoothstep(range(p, fp.end - 0.02, fp.end + 0.04));
      const alpha = appear * vanish;

      wrap.style.opacity = alpha.toFixed(3);
      wrap.style.visibility = alpha > 0.005 ? "visible" : "hidden";

      if (alpha <= 0.005) continue;

      const baseAng = -eased * Math.PI;
      const totalBend = MAX_BEND_RAD * Math.sin(eased * Math.PI);
      const dAng = totalBend / CURVE_STRIPS;
      if (Math.sin(eased * Math.PI) > maxTurnShadow) {
        maxTurnShadow = Math.sin(eased * Math.PI);
      }

      let curX = 0;
      let curZ = 0;

      for (let s = 0; s < CURVE_STRIPS; s++) {
        const stripEl = strips[s];
        const shadeEl = shades?.[s];
        const ang = baseAng + (s + 0.5) * dAng;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        if (stripEl) {
          // Rotate negative angle because CSS rotateY(+deg) turns +X toward -Z
          const deg = (ang * 180) / Math.PI;
          stripEl.style.transform = `translate3d(${curX.toFixed(2)}px, 0, ${curZ.toFixed(2)}px) rotateY(${deg.toFixed(2)}deg)`;
        }

        if (shadeEl) {
          // Smooth Lambertian shading directly from strip surface normal facing light!
          const dark = (1 - Math.abs(cosA)) * SHADOW_STRENGTH * 1.45;
          shadeEl.style.opacity = Math.min(0.55, Math.max(0, dark)).toFixed(3);
        }

        curX += cosA * stripW;
        curZ += -sinA * stripW;
      }
    }

    if (bedShadowRef.current) {
      bedShadowRef.current.style.opacity = (
        maxTurnShadow * SHADOW_STRENGTH +
        Math.sin(coverOpen * Math.PI) * 0.22
      ).toFixed(3);
    }

    // Show thin torn stub along the book's left spine right after the first page begins tearing free
    if (stubEdgeRef.current) {
      stubEdgeRef.current.style.opacity = smoothstep(range(p, 0.45, 0.52)).toFixed(3);
    }

    const desk = deskRef.current;
    if (desk) {
      desk.style.zIndex = p > 0.46 ? "40" : "20";
      desk.style.pointerEvents = p > 0.84 ? "auto" : "none";
      desk.classList.toggle("desk-settled", p > 0.885);
    }

    // Fixed-overlay broken-text heading choreography (NEVER enters from the bottom!):
    //   1. Appears dead-center at (50vw, 48vh) MUCH BIGGER (1.56x) on pure white, assembling from scattered pieces (0.00 -> 0.11).
    //   2. Glides gently up to the top gallery line as the book lowers onto the table (0.12 -> 0.24).
    //   3. Descends softly into its exact resting spot above the 4 cards (0.64 -> 0.84).
    //   4. Scrolls away cleanly WITH the cards once #path finishes (via runway bottom offset)!
    if (headingLayerRef.current && headingRef.current) {
      const runway = runwayRef.current;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const rRect = runway ? runway.getBoundingClientRect() : null;
      const sectionVisible =
        p > 0.001 && (!rRect || (rRect.bottom > 0 && rRect.top < vh * 1.02));

      // Scroll cleanly off the top alongside the cards once #path passes out of sticky lock
      const exitShiftY = rRect ? Math.min(0, rRect.bottom - vh) : 0;

      headingLayerRef.current.style.visibility = sectionVisible ? "visible" : "hidden";
      headingLayerRef.current.style.transform = `translate3d(0, ${exitShiftY.toFixed(1)}px, 0)`;

      const hs = headingSlotRef.current;
      const centerScale = hs.isDesktop ? 1.56 : 1.2;
      const topScale = hs.isDesktop ? 0.78 : 0.82;
      const centerDx = vw * 0.5 - hs.naturalCx;
      const centerDy = vh * 0.48 - hs.naturalCy;
      const topDy = Math.min(-18, 28 - hs.naturalTop);

      const enterA = smoothstep(range(p, 0.0, 0.05));
      const assemble = smootherstep(range(p, 0.0, 0.11));
      const toTop = smootherstep(range(p, 0.12, 0.24));
      const toSlot = smootherstep(range(p, 0.64, 0.84));

      const dx1 = lerp(centerDx, 0, toTop);
      const dy1 = lerp(centerDy, topDy, toTop);
      const sc1 = lerp(centerScale, topScale, toTop);

      const finalDx = lerp(dx1, 0, toSlot);
      const finalDy = lerp(dy1, 0, toSlot);
      const finalSc = lerp(sc1, 1, toSlot);
      const finalAlpha = enterA * lerp(1, lerp(0.9, 1, toSlot), toTop);

      headingRef.current.style.opacity = finalAlpha.toFixed(3);
      headingRef.current.style.transform = `translate3d(${finalDx.toFixed(1)}px, ${finalDy.toFixed(1)}px, 0) scale(${finalSc.toFixed(3)})`;

      // Individual broken-text pieces magnetically snap together into the assembled heading!
      const scatter = 1 - assemble;
      for (let i = 0; i < KICKER_PIECES.length; i++) {
        const el = kickerPieceRefs.current[i];
        if (!el) continue;
        const k = KICKER_PIECES[i];
        el.style.transform = `translate3d(${(k.dx * scatter).toFixed(1)}px, ${(k.dy * scatter).toFixed(1)}px, 0) rotate(${(k.rot * scatter).toFixed(2)}deg)`;
        el.style.opacity = (0.15 + assemble * 0.85).toFixed(3);
      }
      for (let i = 0; i < TITLE_PIECES.length; i++) {
        const el = titlePieceRefs.current[i];
        if (!el) continue;
        const tp = TITLE_PIECES[i];
        el.style.transform = `translate3d(${(tp.dx * scatter).toFixed(1)}px, ${(tp.dy * scatter).toFixed(1)}px, 0) rotate(${(tp.rot * scatter).toFixed(2)}deg)`;
        el.style.opacity = (0.15 + assemble * 0.85).toFixed(3);
      }
    }

    // Real physical tear from ONE side (top-left rips down while bottom-left stays PINNED to spine!)
    // accompanied by realistic diagonal bending/flexing and sweeping curved highlight ridge.
    const slots = slotsRef.current;
    for (let i = 0; i < path.length; i++) {
      const paper = paperRefs.current[i];
      const sheen = paperSheenRefs.current[i];
      const gutter = gutterRefs.current[i];
      const tornEdge = tornEdgeRefs.current[i];
      if (!paper) continue;

      const slot = slots[i] ?? { dx: 0, dy: 0, bookScaleX: 1, bookScaleY: 1 };
      const stack = BOOK_STACK[i] ?? { x: 0, y: 0, r: 0 };
      const pose = SPREAD_POSE[i] ?? { rot: 0, y: 0 };
      const rawT = emerge[i] ?? 0;

      // Sub-phase 1 (0.00 -> 0.40): Pinned-bottom tear! Top-right pulls outward & forward,
      // ripping a V-shaped gap from top -> bottom along the spine while visibly bending in 3D!
      const tearT = smootherstep(range(rawT, 0, 0.4));
      const tearBend = Math.sin(tearT * Math.PI * 0.85);
      // Real bending angles: top-left splits away, sheet bows outward toward viewer (+Z)
      const tearRotZ = tearBend * 13.5; // V-gap peels top-left cleanly off the spine!
      const tearRotY = tearBend * -26; // Outer right edge curls forward toward viewer
      const tearRotX = tearBend * -13; // Top edge pulls upward & forward
      const tearSkewY = tearBend * 5.8; // Diagonal flex matching real bent paper
      const tearSkewX = tearBend * -3.5;

      // Sub-phase 2 (0.34 -> 1.00): Bottom-left snaps cleanly free; curved page glides & flattens into its column
      const flyT = smootherstep(range(rawT, 0.34, 1.0));
      const snapRecoil = Math.sin(range(rawT, 0.32, 0.48) * Math.PI) * 14;
      const startX = slot.dx + shiftX + stack.x;
      const startY = slot.dy + stack.y;

      const flyBend = Math.sin(flyT * Math.PI);
      const liftArc = flyBend * 62;

      const tx = lerp(startX + snapRecoil, 0, flyT);
      const ty = lerp(startY, pose.y, flyT) - liftArc;
      const rotZ = lerp(stack.r + tearRotZ, pose.rot, flyT);
      const rotY = lerp(tearRotY, flyBend * (i % 2 === 0 ? -18 : 16), flyT);
      const rotX = lerp(tearRotX, flyBend * -6, flyT);
      const skewY = lerp(tearSkewY, flyBend * (i % 2 === 0 ? 3.5 : -3.2), flyT);
      const skewX = lerp(tearSkewX, 0, flyT);

      const scX = lerp(slot.bookScaleX, 1, flyT) * (1 - (tearBend * 0.05 + flyBend * 0.05));
      const scY = lerp(slot.bookScaleY, 1, flyT);

      // Square spine corner while bound/ripping -> sleek rounded card once free
      const radLeft = Math.round(lerp(0, 14, smoothstep(range(rawT, 0.36, 0.76))));
      const radRight = Math.round(lerp(8, 14, smoothstep(range(rawT, 0.36, 0.76))));
      paper.style.borderRadius = `${radLeft}px ${radRight}px ${radRight}px ${radLeft}px`;
      paper.style.boxShadow =
        rawT < 0.04
          ? "none"
          : `0 ${Math.round(14 + (tearBend + flyBend) * 18)}px ${Math.round(28 + (tearBend + flyBend) * 32)}px -14px rgb(15 23 42 / ${(lerp(0.08, 0.3, Math.max(tearBend, flyT))).toFixed(3)})`;

      paper.style.opacity = paperReveal.toFixed(3);
      paper.style.visibility = paperReveal > 0.005 ? "visible" : "hidden";
      paper.style.transformOrigin = "0% 100%";
      paper.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) perspective(1150px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotate(${rotZ.toFixed(2)}deg) skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg) scale(${scX.toFixed(4)}, ${scY.toFixed(4)})`;

      // Spine binding gutter shadow fades out right after the rip clears the spine
      if (gutter) {
        gutter.style.opacity = (1 - smoothstep(range(rawT, 0.28, 0.6))).toFixed(3);
      }

      // Jagged torn left edge progressively unzips TOP -> BOTTOM matching the real V-shaped tear!
      if (tornEdge) {
        const ripPct = clamp01(range(rawT, 0.02, 0.38)) * 100;
        const edgeFade = 1 - smoothstep(range(rawT, 0.56, 0.88));
        tornEdge.style.clipPath = `inset(0 0 ${(100 - ripPct).toFixed(1)}% 0)`;
        tornEdge.style.opacity = (ripPct > 1 ? edgeFade : 0).toFixed(3);
      }

      // Diagonal curved light crest sliding across the bent paper sheet during both tear & flight
      if (sheen) {
        const bendGlow = Math.max(tearBend * 0.72, flyBend * 0.58);
        sheen.style.opacity = bendGlow.toFixed(3);
        sheen.style.transform = `translate3d(${lerp(-50, 120, rawT).toFixed(1)}%, 0, 0) rotate(-18deg)`;
      }
    }
  }, []);

  // Gentle 3D pointer tilt while hovering the closed/opening book
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let rafId = 0;
    const step = () => {
      const t = tiltRef.current;
      t.rx += (t.targetRx - t.rx) * 0.1;
      t.ry += (t.targetRy - t.ry) * 0.1;
      applyFrame(latestPRef.current);
      if (
        Math.abs(t.targetRx - t.rx) > 0.04 ||
        Math.abs(t.targetRy - t.ry) > 0.04
      ) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };
    const kick = () => {
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (latestPRef.current > 0.4 || window.innerWidth < 1024) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      tiltRef.current.targetRy = nx * 8;
      tiltRef.current.targetRx = -ny * 6;
      kick();
    };
    const onLeave = () => {
      tiltRef.current.targetRx = 0;
      tiltRef.current.targetRy = 0;
      kick();
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [applyFrame]);

  useEffect(() => {
    measureSlots();
    applyFrame(smoothProgress.get());
    const onResize = () => {
      measureSlots();
      applyFrame(smoothProgress.get());
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [applyFrame, measureSlots, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", applyFrame);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  return (
    <section
      id="path"
      ref={runwayRef}
      aria-label="Experience and education"
      className="relative w-full scroll-mt-0 bg-[#f9f8f5]"
      style={{ height: `${RUNWAY_SVH}svh` }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[#f9f8f5] px-5 sm:px-8"
      >
        {/* LAYER 1 (z-10): Hardcover BACK BOARD, inset cream page block & orange ribbon bookmark */}
        <div
          ref={bookBackStageRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5"
          style={{ visibility: "hidden" }}
        >
          <div
            ref={bookBackWrapRef}
            className="relative w-[19.25rem] will-change-transform sm:w-[23.25rem]"
            style={{ aspectRatio: "807 / 1024", perspective: "1450px" }}
          >
            <div
              ref={bookShadowRef}
              className="absolute -bottom-5 inset-x-[3%] h-10 rounded-[50%] bg-[#121210] blur-xl will-change-transform"
              style={{ opacity: 0.22 }}
            />

            {/* Slender orange ribbon bookmark peeking below */}
            <div
              className="absolute -bottom-[24px] left-[36%] h-[34px] w-[13px] bg-[linear-gradient(90deg,#d9440d_0%,#ff5a1f_55%,#c43706_100%)] shadow-[0_6px_12px_-4px_rgb(180_50_0/0.55)]"
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)" }}
            />

            <div className="relative h-full w-full rounded-l-[4px] rounded-r-[10px] bg-[linear-gradient(160deg,#1d1e20_0%,#121315_100%)] shadow-[0_26px_56px_-18px_rgb(12_12_14/0.44),inset_0_1px_0_rgb(255_255_255/0.14)]">
              <div className="absolute inset-y-0 left-0 w-[18px] rounded-l-[4px] bg-[linear-gradient(90deg,#6e2806_0%,#c24a0d_52%,#5c2004_100%)]" />
              <div className="absolute bottom-[8px] left-[18px] right-[7px] top-[8px] rounded-r-[6px] border-r border-[#cdc6b8] bg-[repeating-linear-gradient(90deg,#f5f1e8_0px,#f5f1e8_2px,#dfd9cb_2px,#dfd9cb_3px)] shadow-[inset_4px_0_10px_rgb(0_0_0/0.16)]" />

              {/* Inner warm cream page bed + dynamic cast shadow + torn stub remaining at spine */}
              <div className="absolute bottom-[10px] left-[18px] right-[14px] top-[10px] overflow-hidden rounded-r-[5px] bg-[linear-gradient(90deg,#dcd6c9_0%,#f7f4ec_14%,#fcfaf5_100%)] shadow-[inset_10px_0_20px_-12px_rgb(0_0_0/0.24)]">
                <div
                  ref={bedShadowRef}
                  className="pointer-events-none absolute inset-y-0 left-0 w-[60%] bg-[linear-gradient(90deg,rgb(0_0_0/0.48),transparent)] opacity-0"
                />
                <div
                  ref={stubEdgeRef}
                  className="pointer-events-none absolute inset-y-0 left-0 w-[10px] opacity-0"
                >
                  <svg
                    viewBox="0 0 10 300"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <path d={JAGGED_EDGE_PATH} fill="#efe9dc" stroke="rgba(28,25,23,0.18)" strokeWidth="0.6" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 2 (z-20 inside book -> z-40 settled): ACTUAL 4 experience & education cards + heading */}
        <div
          ref={deskRef}
          className="group/desk pointer-events-none relative z-20 mx-auto w-full max-w-[78rem]"
        >
          {/* Spacer reserving the exact natural slot where the animated heading settles */}
          <div aria-hidden className="mb-8 h-[4.75rem] sm:h-[5.5rem] lg:mb-11" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {path.map((item, i) => (
              <CertificateSheet
                key={item.id}
                item={item}
                index={i}
                onSelect={() => setSelectedId(item.id)}
                refCallback={(node) => {
                  paperRefs.current[i] = node;
                }}
                sheenRefCallback={(node) => {
                  paperSheenRefs.current[i] = node;
                }}
                gutterRefCallback={(node) => {
                  gutterRefs.current[i] = node;
                }}
                tornEdgeRefCallback={(node) => {
                  tornEdgeRefs.current[i] = node;
                }}
              />
            ))}
          </div>
        </div>

        {/* LAYER 3 (z-30): True cylindrical-arc Page Flip cascade + uploaded FRONT COVER photo */}
        <div
          ref={bookCoverStageRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-5"
          style={{ visibility: "hidden" }}
        >
          <div
            ref={bookCoverWrapRef}
            className="relative w-[19.25rem] will-change-transform sm:w-[23.25rem]"
            style={{ aspectRatio: "807 / 1024", perspective: "1450px" }}
          >
            {/* Three rapid bending pages built from 8 flat sibling strips (exact 1.36 rad arc!) */}
            {FAST_PAGES.map((fp, pageIdx) => (
              <div
                key={fp.id}
                ref={(node) => {
                  fastPageWrapRefs.current[pageIdx] = node;
                }}
                style={{
                  zIndex: 10 + (FAST_PAGES.length - pageIdx),
                  transformStyle: "preserve-3d",
                  visibility: "hidden",
                  opacity: 0,
                }}
                className="pointer-events-none absolute bottom-[10px] left-[18px] right-[14px] top-[10px]"
              >
                {Array.from({ length: CURVE_STRIPS }, (_, s) => {
                  const pct = 100 / CURVE_STRIPS;
                  const isEdge = s === CURVE_STRIPS - 1;
                  const isSpine = s === 0;
                  return (
                    <div
                      key={s}
                      ref={(node) => {
                        fastStripRefs.current[pageIdx][s] = node;
                      }}
                      style={{
                        width: `calc(${pct}% + 1.2px)`,
                        transformOrigin: "0% 50%",
                        transformStyle: "preserve-3d",
                      }}
                      className="absolute inset-y-0 left-0 will-change-transform"
                    >
                      {/* Front cream strip slice */}
                      <div
                        style={{
                          backfaceVisibility: "hidden",
                          background: isSpine
                            ? `linear-gradient(90deg, ${fp.shade} 0%, ${fp.tint} 100%)`
                            : fp.tint,
                          borderRight: isEdge ? "1px solid #d1cabd" : undefined,
                        }}
                        className={`absolute inset-0 ${isEdge ? "rounded-r-[6px]" : ""}`}
                      >
                        <div
                          className="absolute inset-x-0 bottom-[20%] top-[24%] opacity-35"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(180deg, transparent 0px, transparent 19px, rgb(30 41 59 / 0.14) 19px, rgb(30 41 59 / 0.14) 20px)",
                          }}
                        />
                        <div
                          ref={(node) => {
                            fastStripShadeRefs.current[pageIdx][s] = node;
                          }}
                          className="pointer-events-none absolute inset-0 bg-[#1a1612] opacity-0"
                        />
                      </div>

                      {/* Back cream strip slice (visible cleanly past -90°) */}
                      <div
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                          background: isEdge
                            ? `linear-gradient(270deg, ${fp.shade} 0%, ${fp.tint} 100%)`
                            : fp.tint,
                        }}
                        className={`absolute inset-0 ${isEdge ? "rounded-l-[6px]" : ""}`}
                      />
                    </div>
                  );
                })}
              </div>
            ))}

            {/* FRONT HARDCOVER using exact uploaded cover photo (/img/book-cover.jpg) */}
            <div
              ref={frontCoverRef}
              style={{
                transformOrigin: "0% 50%",
                transformStyle: "preserve-3d",
                zIndex: 30,
              }}
              className="absolute inset-0 will-change-transform"
            >
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="absolute inset-0 overflow-hidden rounded-l-[4px] rounded-r-[10px] bg-[#141413] shadow-[0_22px_48px_-16px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.22)]"
              >
                <Image
                  src="/img/book-cover.jpg"
                  alt="Siyam Mahdi — The Story of My Experience"
                  fill
                  loading="eager"
                  quality={95}
                  sizes="(max-width: 640px) 320px, 400px"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-y-0 left-[17px] w-[4px] bg-[linear-gradient(90deg,rgb(0_0_0/0.42),rgb(255_255_255/0.14)_60%,transparent)]" />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgb(255_255_255/0.12)_0%,transparent_38%,transparent_72%,rgb(0_0_0/0.12)_100%)]" />
                <div
                  ref={coverShadeRef}
                  className="pointer-events-none absolute inset-0 bg-[#120b06] opacity-0"
                />
              </div>

              <div
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className="absolute inset-0 overflow-hidden rounded-l-[10px] rounded-r-[4px] bg-[linear-gradient(160deg,#ede8de_0%,#e2dcd0_100%)] shadow-[inset_-14px_0_24px_-12px_rgb(0_0_0/0.24)]"
              >
                <div className="absolute inset-y-0 right-0 w-[18px] bg-[linear-gradient(90deg,transparent,rgb(110_40_6/0.55))]" />
                <div className="absolute bottom-8 left-7 right-9 top-8 border border-[#141413]/[0.07]" />
              </div>
            </div>
          </div>
        </div>

        {/* Single opaque white curtain veil — eliminates X-ray bleed during entrance */}
        <div
          ref={veilRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[35] bg-[#f9f8f5]"
          style={{ opacity: 1 }}
        />
      </div>

      {/* Fixed viewport heading layer (z-[45]) — appears FIRST dead-center (BIG, broken-text assembly),
          then steps up above the book and descends cleanly into its resting slot above the 4 cards */}
      <div
        ref={headingLayerRef}
        aria-hidden
        style={{ visibility: "hidden" }}
        className="pointer-events-none fixed inset-0 z-[45] flex items-center justify-center px-5 sm:px-8"
      >
        <div className="mx-auto w-full max-w-[78rem]">
          <div
            ref={headingRef}
            style={{ opacity: 0 }}
            className="mx-auto mb-8 h-[4.75rem] w-fit text-center will-change-transform sm:h-[5.5rem] lg:mx-0 lg:mb-11 lg:text-left"
          >
            <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-signal lg:justify-start">
              {KICKER_PIECES.map((k, i) => (
                <span
                  key={k.text}
                  ref={(node) => {
                    kickerPieceRefs.current[i] = node;
                  }}
                  className="inline-block will-change-transform"
                >
                  {k.text}
                </span>
              ))}
            </p>
            <h2 className="mt-2.5 flex flex-wrap items-baseline justify-center gap-x-[0.26em] text-[2rem] font-semibold leading-[1.03] tracking-[-0.045em] text-[#111318] sm:text-[2.65rem] lg:justify-start">
              {TITLE_PIECES.map((tp, i) => (
                <span
                  key={tp.text}
                  ref={(node) => {
                    titlePieceRefs.current[i] = node;
                  }}
                  className={`inline-block will-change-transform ${
                    tp.accent ? "font-serif font-normal italic text-signal" : ""
                  }`}
                >
                  {tp.text}
                </span>
              ))}
            </h2>
          </div>
          {/* Matches the 4-card grid height so headingRef's natural resting spot aligns to the exact pixel */}
          <div aria-hidden className="h-[21rem] lg:h-[24.5rem]" />
        </div>
      </div>

      {/* Focused full-size card viewer on click */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedItem.role} at ${selectedItem.place}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0d0c]/45 p-5 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative w-full max-w-[30rem]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close document"
              className="absolute -right-3 -top-3 z-30 grid size-9 place-items-center rounded-full border border-black/15 bg-white text-[#171614] shadow-lg transition hover:scale-105"
            >
              <Close className="size-4" />
            </button>
            <CertificateSheet item={selectedItem} index={0} zoomed />
          </div>
        </div>
      )}
    </section>
  );
}

function CertificateSheet({
  item,
  index,
  zoomed = false,
  onSelect,
  refCallback,
  sheenRefCallback,
  gutterRefCallback,
  tornEdgeRefCallback,
}: {
  item: (typeof path)[number];
  index: number;
  zoomed?: boolean;
  onSelect?: () => void;
  refCallback?: (node: HTMLElement | null) => void;
  sheenRefCallback?: (node: HTMLDivElement | null) => void;
  gutterRefCallback?: (node: HTMLDivElement | null) => void;
  tornEdgeRefCallback?: (node: HTMLDivElement | null) => void;
}) {
  const theme = BRAND[item.id] ?? BRAND.techwitpro;

  return (
    <article
      ref={refCallback}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      style={
        zoomed
          ? undefined
          : {
              opacity: refCallback ? 0 : 1,
              visibility: refCallback ? "hidden" : "visible",
              zIndex: 20 + (path.length - 1 - index),
            }
      }
      className={`paper-card group/paper relative flex flex-col justify-between overflow-hidden rounded-[14px] border border-[#0f172a]/[0.08] text-left text-[#111318] shadow-[0_18px_40px_-18px_rgb(15_23_42/0.22),0_4px_12px_-4px_rgb(15_23_42/0.07)] ${theme.surface} ${
        zoomed
          ? "min-h-[30rem] p-7 shadow-[0_40px_90px_-20px_rgb(0_0_0/0.45)]"
          : "min-h-[21rem] cursor-pointer p-5 will-change-transform lg:min-h-[24.5rem]"
      }`}
    >
      {/* Book-spine gutter binding shadow (fades out once the page tears free of the book!) */}
      {!zoomed && (
        <>
          <div
            ref={gutterRefCallback}
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[34px] bg-[linear-gradient(90deg,rgb(0_0_0/0.24)_0%,rgb(0_0_0/0.09)_38%,transparent_100%)]"
          />
          <div
            ref={tornEdgeRefCallback}
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-[9px] opacity-0"
          >
            <svg
              viewBox="0 0 10 300"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <path
                d={JAGGED_EDGE_PATH}
                fill="#ffffff"
                stroke="rgba(15,23,42,0.16)"
                strokeWidth="0.6"
              />
            </svg>
          </div>
          <div
            ref={sheenRefCallback}
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[60%] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.72)_50%,transparent)] opacity-0 will-change-transform"
          />
        </>
      )}

      <SculpturalMark id={item.id} />

      <div className="relative z-10 flex items-start justify-between">
        <OrgLogo id={item.id} />
      </div>

      <div className={`relative z-10 ${zoomed ? "my-6" : "my-4"}`}>
        <p className={`text-[1.08rem] font-extrabold leading-tight tracking-[-0.03em] text-[#0c0e12] ${zoomed ? "text-[1.35rem]" : ""}`}>
          {theme.kicker}
        </p>
        <h3
          className={`mt-0.5 font-normal leading-[1.08] tracking-[-0.035em] text-[#111318] ${
            zoomed ? "text-[1.95rem]" : "text-[1.35rem] sm:text-[1.42rem]"
          }`}
        >
          {item.role}
        </h3>

        <div className={`mt-4 space-y-1.5 text-[#374151] ${zoomed ? "text-[0.95rem]" : "text-[0.76rem]"}`}>
          <p className="leading-[1.38]">
            {theme.roleLabel}
            <br />
            <span className={`font-bold text-[#0c0e12] ${zoomed ? "text-[1.05rem]" : "text-[0.84rem]"}`}>
              {item.place}
            </span>
          </p>
          <p className="pt-0.5 leading-[1.38]">
            {theme.introLabel}{" "}
            <span className="font-semibold text-[#111318]">{item.when}</span>
          </p>
          <p className="max-w-[26ch] pt-1 leading-[1.45] text-[#4b5563]">
            {item.note}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-3 border-t border-[#0f172a]/[0.08] pt-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold tracking-[0.01em] text-[#111827]">
            <span className={`size-1.5 shrink-0 rounded-full ${theme.dot}`} />
            <span>{item.stamp}</span>
          </p>
          <p className="mt-0.5 truncate text-[0.6rem] text-[#64748b]">
            {theme.metaLine}
          </p>
        </div>

        <p
          className={`shrink-0 text-right font-medium tabular-nums text-[#334155] ${
            zoomed ? "text-[0.72rem]" : "text-[0.62rem]"
          }`}
        >
          {theme.rightDate}
        </p>
      </div>
    </article>
  );
}

/** Accessible reduced-motion fallback on clean white surface. */
function StaticExperience() {
  return (
    <section
      id="path"
      aria-labelledby="path-title"
      className="bg-[#f9f8f5] py-24 text-[#0d0d0c] sm:py-32"
    >
      <div className="mx-auto max-w-[78rem] px-5 sm:px-8">
        <div className="mb-10">
          <p className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-signal">
            Experience &amp; Education
          </p>
          <h2
            id="path-title"
            className="mt-2.5 text-[2rem] font-semibold leading-[1.03] tracking-[-0.045em] text-[#111318] sm:text-[2.65rem]"
          >
            Where I&apos;ve built{" "}
            <span className="font-serif font-normal italic text-signal">
              and learned.
            </span>
          </h2>
        </div>
        <div className="desk-settled group/desk grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {path.map((item, i) => (
            <CertificateSheet key={item.id} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
