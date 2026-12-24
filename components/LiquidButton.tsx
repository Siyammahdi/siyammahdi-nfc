"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof CommonProps | "ref"> & {
    href?: undefined;
    ref?: Ref<HTMLButtonElement>;
  };

type ButtonAsAnchor = CommonProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof CommonProps | "ref"> & {
    href: string;
    prefetch?: boolean;
    ref?: Ref<HTMLAnchorElement>;
  };

export type LiquidButtonProps = ButtonAsButton | ButtonAsAnchor;

// Number of coupled wave nodes evenly spaced around the pill perimeter.
const N = 40;
const PAD = 18;
const K_REST = 0.085;
const K_NEIGHBOR = 0.24;
const DAMP = 0.875;
const MAX_DISP = 10.5;

type RimPoint = {
  x: number;
  y: number;
  nx: number;
  ny: number;
};

const isInternalHref = (href: string) =>
  href.startsWith("/") && !href.startsWith("//") && !href.endsWith(".vcf");

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Generates N arc-length-uniform points around a stadium pill (W x H)
 * with outward unit normals so ripples travel smoothly across both straights and arcs.
 */
function samplePill(w: number, h: number): RimPoint[] {
  const r = Math.min(w, h) / 2;
  const straight = Math.max(0, w - 2 * r);
  const arc = Math.PI * r;
  const perim = 2 * straight + 2 * arc;
  const pts: RimPoint[] = [];

  for (let i = 0; i < N; i++) {
    const s = (i / N) * perim;
    if (s < straight) {
      pts.push({ x: r + s, y: 0, nx: 0, ny: -1 });
    } else if (s < straight + arc) {
      const th = -Math.PI / 2 + (s - straight) / Math.max(0.001, r);
      const nx = Math.cos(th);
      const ny = Math.sin(th);
      pts.push({ x: w - r + nx * r, y: r + ny * r, nx, ny });
    } else if (s < 2 * straight + arc) {
      pts.push({ x: w - r - (s - straight - arc), y: h, nx: 0, ny: 1 });
    } else {
      const th = Math.PI / 2 + (s - 2 * straight - arc) / Math.max(0.001, r);
      const nx = Math.cos(th);
      const ny = Math.sin(th);
      pts.push({ x: r + nx * r, y: r + ny * r, nx, ny });
    }
  }
  return pts;
}

/** Closed C1 quadratic-midpoint spline through the displaced perimeter nodes. */
function buildWaterPath(pts: RimPoint[], disp: Float32Array): string {
  const len = pts.length;
  const xs = new Float32Array(len);
  const ys = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const pt = pts[i];
    const d = disp[i];
    xs[i] = pt.x + pt.nx * d + PAD;
    ys[i] = pt.y + pt.ny * d + PAD;
  }

  let d = `M ${((xs[len - 1] + xs[0]) * 0.5).toFixed(2)} ${((ys[len - 1] + ys[0]) * 0.5).toFixed(2)}`;
  for (let i = 0; i < len; i++) {
    const j = (i + 1) % len;
    const mx = (xs[i] + xs[j]) * 0.5;
    const my = (ys[i] + ys[j]) * 0.5;
    d += ` Q ${xs[i].toFixed(2)} ${ys[i].toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
  }
  return d + " Z";
}

/**
 * Water-drop pill button: the button's OWN silhouette is a coupled 1D wave ring.
 * - Zero idle loops or SVG overhead when calm.
 * - On enter: the rim dimples and sends two real ripples racing around the button edge.
 * - On move: the water edge clings softly to the pointer and stirs smoothly.
 * - On leave: the exit edge stretches outward after your cursor, snaps free, and ripples to rest.
 * - On click/tap: volume-preserving splash wave + soft inner concentric meniscus ripple.
 */
export function LiquidButton({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...rest
}: LiquidButtonProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [waveBox, setWaveBox] = useState<{ w: number; h: number; d: string } | null>(null);
  const waveActive = waveBox !== null;
  const [onLight, setOnLight] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const shapeRef = useRef<SVGPathElement | null>(null);
  const glassBaseUseRef = useRef<SVGUseElement | null>(null);
  const orangeBaseUseRef = useRef<SVGUseElement | null>(null);
  const boneFillUseRef = useRef<SVGUseElement | null>(null);
  const orangeFillUseRef = useRef<SVGUseElement | null>(null);
  const glassRimUseRef = useRef<SVGUseElement | null>(null);
  const orangeRimUseRef = useRef<SVGUseElement | null>(null);
  const sheenUseRef = useRef<SVGUseElement | null>(null);
  const rippleRef = useRef<SVGCircleElement | null>(null);
  const boneFillGradRef = useRef<SVGRadialGradientElement | null>(null);
  const orangeFillGradRef = useRef<SVGRadialGradientElement | null>(null);
  const sheenGradRef = useRef<SVGRadialGradientElement | null>(null);
  const contentRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const variantRef = useRef<ButtonVariant>(variant);
  const prevVariantRef = useRef<ButtonVariant>(variant);
  const holdFillRef = useRef(false);

  const sim = useRef({
    w: 120,
    h: 44,
    pts: [] as RimPoint[],
    disp: new Float32Array(N),
    vel: new Float32Array(N),
    hovered: false,
    pressed: false,
    // pointer position inside button coords
    tx: 60,
    ty: 22,
    lastX: 60,
    lastY: 22,
    bx: 60,
    by: 22,
    // inner color fill 0..1
    fill: 0,
    tFill: 0,
    // smooth variant pour transition (ghost/secondary <-> primary orange)
    orange: variant === "primary" ? 1 : 0,
    pouring: false,
    draining: false,
    pour: 0,
    pourStart: 0,
    pourFrom: variant === "primary" ? 1 : 0,
    ox: 60,
    oy: 22,
    // subtle content float
    cx: 0,
    cy: 0,
    // internal click ripple progress
    ripActive: false,
    ripX: 60,
    ripY: 22,
    ripR: 0,
    ripMax: 80,
    ripAlpha: 0,
  });

  const disabled = "disabled" in rest && Boolean(rest.disabled);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  /**
   * Injects a localized smooth Gaussian impulse into the perimeter wave ring.
   * When `volumeConserve` is true, adds slight outward shoulders so the water feels incompressible.
   */
  const impulseAt = (x: number, y: number, strength: number, radiusPx: number, volumeConserve = true) => {
    const s = sim.current;
    const pts = s.pts;
    if (!pts.length) return;
    const inv2 = 1 / Math.max(8, 2 * radiusPx * radiusPx);
    let total = 0;
    const wts = new Float32Array(pts.length);
    for (let i = 0; i < pts.length; i++) {
      const dx = pts[i].x - x;
      const dy = pts[i].y - y;
      const wt = Math.exp(-(dx * dx + dy * dy) * inv2);
      wts[i] = wt;
      total += wt;
    }
    const mean = total / pts.length;
    for (let i = 0; i < pts.length; i++) {
      const push = volumeConserve ? wts[i] - mean * 0.42 : wts[i];
      s.vel[i] += push * strength;
    }
  };

  const renderFrame = useCallback(() => {
    const s = sim.current;
    const svg = svgRef.current;
    if (!svg || !s.pts.length) return;

    // One atomic DOM write updates clip, static base layers, liquid pours, sheen, and rims.
    // All gradient IDs stay constant for the SVG's lifetime, eliminating browser paint-cache flicker.
    shapeRef.current?.setAttribute("d", buildWaterPath(s.pts, s.disp));

    const v = variantRef.current;
    const ease = s.pouring || s.draining ? 1 - Math.pow(1 - Math.min(1, s.pour), 3) : 1;
    const orange = s.pouring
      ? s.pourFrom + (1 - s.pourFrom) * ease
      : s.draining
        ? s.pourFrom * (1 - ease)
        : v === "primary"
          ? 1
          : 0;
    s.orange = orange;

    // Base glass & base orange silhouettes cross-fade seamlessly with zero invisible gap.
    const glassAlpha =
      v === "secondary"
        ? s.pouring || s.draining
          ? Math.max(0, 1 - orange)
          : 1
        : v === "primary"
          ? s.pouring
            ? Math.max(0, 1 - orange)
            : 0
          : s.draining
            ? Math.max(s.fill, 0)
            : Math.max(0, Math.min(1, s.fill));

    const orangeBaseAlpha = s.pouring ? Math.pow(orange, 1.35) : s.draining ? orange : v === "primary" ? 1 : 0;
    const orangeRimAlpha = s.pouring || s.draining ? orange : v === "primary" ? 1 : 0;
    const glassRimAlpha = glassAlpha;

    glassBaseUseRef.current?.setAttribute("opacity", glassAlpha.toFixed(3));
    orangeBaseUseRef.current?.setAttribute("opacity", orangeBaseAlpha.toFixed(3));
    glassRimUseRef.current?.setAttribute("opacity", glassRimAlpha.toFixed(3));
    orangeRimUseRef.current?.setAttribute("opacity", orangeRimAlpha.toFixed(3));

    // Primary hover bone-white liquid glide (suppressed while pouring so newly activated tab stays orange).
    if (boneFillUseRef.current && boneFillGradRef.current) {
      if (v === "primary" && !s.pouring && s.fill > 0.005) {
        const radius = Math.max(s.w, s.h) * (0.28 + s.fill * 1.15);
        boneFillGradRef.current.setAttribute("cx", `${(s.bx + PAD).toFixed(1)}`);
        boneFillGradRef.current.setAttribute("cy", `${(s.by + PAD).toFixed(1)}`);
        boneFillGradRef.current.setAttribute("r", `${radius.toFixed(1)}`);
        boneFillUseRef.current.setAttribute("opacity", Math.min(1, s.fill * 1.35).toFixed(3));
      } else {
        boneFillUseRef.current.setAttribute("opacity", "0");
      }
    }

    // Orange liquid radial gradient: serves BOTH click-pour activation (ghost/secondary -> primary)
    // AND cursor-following hover liquid on secondary pills.
    if (orangeFillUseRef.current && orangeFillGradRef.current) {
      if (s.pouring) {
        const radius = Math.max(s.w, s.h) * (0.22 + ease * 1.36);
        orangeFillGradRef.current.setAttribute("cx", `${(s.ox + PAD).toFixed(1)}`);
        orangeFillGradRef.current.setAttribute("cy", `${(s.oy + PAD).toFixed(1)}`);
        orangeFillGradRef.current.setAttribute("r", `${radius.toFixed(1)}`);
        orangeFillUseRef.current.setAttribute("opacity", Math.min(1, ease * 1.55).toFixed(3));
      } else if (v === "secondary" && !s.draining && s.fill > 0.005) {
        const radius = Math.max(s.w, s.h) * (0.28 + s.fill * 1.15);
        orangeFillGradRef.current.setAttribute("cx", `${(s.bx + PAD).toFixed(1)}`);
        orangeFillGradRef.current.setAttribute("cy", `${(s.by + PAD).toFixed(1)}`);
        orangeFillGradRef.current.setAttribute("r", `${radius.toFixed(1)}`);
        orangeFillUseRef.current.setAttribute("opacity", Math.min(1, s.fill * 1.35).toFixed(3));
      } else {
        orangeFillUseRef.current.setAttribute("opacity", "0");
      }
    }

    // Wet specular meniscus highlight glides softly with the pour wave or hover fill.
    if (sheenGradRef.current && sheenUseRef.current) {
      if (s.pouring) {
        const crest = Math.sin(Math.min(1, s.pour) * Math.PI) * 0.65;
        sheenGradRef.current.setAttribute("cx", `${(s.ox + PAD).toFixed(1)}`);
        sheenGradRef.current.setAttribute("cy", `${(s.oy + PAD - s.h * 0.1).toFixed(1)}`);
        sheenGradRef.current.setAttribute("r", `${Math.max(48, s.w * (0.28 + ease * 0.42)).toFixed(1)}`);
        sheenUseRef.current.setAttribute("opacity", crest.toFixed(3));
      } else if (s.fill > 0.005 && v !== "ghost") {
        sheenGradRef.current.setAttribute("cx", `${(s.bx + PAD).toFixed(1)}`);
        sheenGradRef.current.setAttribute("cy", `${(s.by + PAD - s.h * 0.12).toFixed(1)}`);
        sheenGradRef.current.setAttribute("r", `${Math.max(46, s.w * 0.42).toFixed(1)}`);
        sheenUseRef.current.setAttribute("opacity", (s.fill * 0.9).toFixed(3));
      } else {
        sheenUseRef.current.setAttribute("opacity", "0");
      }
    }

    // Gentle internal click meniscus ripple.
    if (rippleRef.current) {
      if (s.ripActive && s.ripAlpha > 0.01) {
        rippleRef.current.setAttribute("cx", `${(s.ripX + PAD).toFixed(1)}`);
        rippleRef.current.setAttribute("cy", `${(s.ripY + PAD).toFixed(1)}`);
        rippleRef.current.setAttribute("r", `${s.ripR.toFixed(1)}`);
        rippleRef.current.setAttribute("opacity", `${s.ripAlpha.toFixed(3)}`);
      } else {
        rippleRef.current.setAttribute("opacity", "0");
      }
    }

    if (contentRef.current) {
      contentRef.current.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null || prefersReducedMotion()) return;

    const tick = () => {
      const s = sim.current;
      const disp = s.disp;
      const vel = s.vel;
      const next = new Float32Array(N);

      let maxEnergy = 0;
      for (let i = 0; i < N; i++) {
        const prev = disp[(i - 1 + N) % N];
        const nxt = disp[(i + 1) % N];
        const curr = disp[i];
        // Restoring force + neighbor surface-tension coupling.
        const acc = -curr * K_REST + (prev + nxt - 2 * curr) * K_NEIGHBOR;
        const nv = (vel[i] + acc) * DAMP;
        vel[i] = nv;
        const nd = Math.max(-MAX_DISP, Math.min(MAX_DISP, curr + nv));
        next[i] = nd;
        const e = Math.abs(nd) + Math.abs(nv);
        if (e > maxEnergy) maxEnergy = e;
      }
      s.disp = next;

      // Soft cursor tracking for inner water light & subtle content glide.
      s.bx += (s.tx - s.bx) * 0.14;
      s.by += (s.ty - s.by) * 0.14;
      const tFill = !holdFillRef.current && (s.hovered || s.pressed) ? 1 : 0;
      s.tFill = tFill;
      s.fill += (tFill - s.fill) * (tFill > s.fill ? 0.13 : 0.085);

      const tcx = s.hovered ? ((s.tx / Math.max(1, s.w)) * 2 - 1) * Math.min(3.5, s.w * 0.025) : 0;
      const tcy = s.hovered ? ((s.ty / Math.max(1, s.h)) * 2 - 1) * 1.8 : 0;
      s.cx += (tcx - s.cx) * 0.12;
      s.cy += (tcy - s.cy) * 0.12;

      if (s.pouring) {
        s.pour = Math.min(1, (performance.now() - s.pourStart) / 360);
        if (s.pour >= 1) {
          s.pouring = false;
          s.orange = 1;
        }
      } else if (s.draining) {
        s.pour = Math.min(1, (performance.now() - s.pourStart) / 260);
        if (s.pour >= 1) {
          s.draining = false;
          s.orange = 0;
        }
      }

      if (s.ripActive) {
        s.ripR += (s.ripMax - s.ripR) * 0.11;
        s.ripAlpha *= 0.91;
        if (s.ripAlpha < 0.015) s.ripActive = false;
      }

      renderFrame();

      const settled =
        !s.hovered &&
        !s.pressed &&
        !s.ripActive &&
        !s.pouring &&
        !s.draining &&
        s.fill < 0.01 &&
        maxEnergy < 0.06 &&
        Math.abs(s.cx) < 0.05 &&
        Math.abs(s.cy) < 0.05;

      if (settled) {
        s.disp.fill(0);
        s.vel.fill(0);
        s.fill = 0;
        s.cx = 0;
        s.cy = 0;
        if (contentRef.current) contentRef.current.style.transform = "";
        rafRef.current = null;
        setWaveBox(null);
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [renderFrame]);

  // Synchronize SVG attributes before browser paint on activation AND on variant switch.
  // Switching ghost/secondary <-> primary triggers a soft liquid pour/drain across the pill.
  useLayoutEffect(() => {
    variantRef.current = variant;
    const s = sim.current;
    if (prevVariantRef.current !== variant) {
      const prev = prevVariantRef.current;
      prevVariantRef.current = variant;
      s.fill = 0;
      s.tFill = 0;
      holdFillRef.current = s.hovered || s.pressed;

      if (waveActive && !prefersReducedMotion()) {
        if (variant === "primary" && prev !== "primary") {
          s.pouring = true;
          s.draining = false;
          s.pour = 0;
          s.pourStart = performance.now();
          s.pourFrom = Math.min(1, Math.max(0, s.orange));
          s.ox = s.tx;
          s.oy = s.ty;
        } else if (prev === "primary" && variant !== "primary") {
          s.draining = true;
          s.pouring = false;
          s.pour = 0;
          s.pourStart = performance.now();
          s.pourFrom = Math.min(1, Math.max(0, s.orange));
        }
      } else {
        s.pouring = false;
        s.draining = false;
        s.orange = variant === "primary" ? 1 : 0;
      }
    }
    if (!waveActive || !svgRef.current) return;
    renderFrame();
    startLoop();
  }, [waveActive, variant, renderFrame, startLoop]);

  useEffect(() => stopLoop, [stopLoop]);

  const activateWave = () => {
    const s = sim.current;
    if (!s.pts.length || s.w <= 0 || s.h <= 0) return;
    const d = buildWaterPath(s.pts, s.disp);
    setWaveBox((prev) =>
      prev && Math.abs(prev.w - s.w) < 0.5 && Math.abs(prev.h - s.h) < 0.5
        ? prev
        : { w: s.w, h: s.h, d },
    );
  };

  const ensureGeometry = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const s = sim.current;
    if (Math.abs(rect.width - s.w) > 0.5 || Math.abs(rect.height - s.h) > 0.5 || !s.pts.length) {
      s.w = rect.width;
      s.h = rect.height;
      s.pts = samplePill(rect.width, rect.height);
    }
    return rect;
  };

  const onEnter = (e: PointerEvent<HTMLElement>) => {
    if (disabled || prefersReducedMotion() || e.pointerType !== "mouse") return;
    setOnLight(Boolean(e.currentTarget.closest(".surface-light")));
    const rect = ensureGeometry(e.currentTarget);
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = sim.current;
    holdFillRef.current = false;
    s.hovered = true;
    s.tx = x;
    s.ty = y;
    s.lastX = x;
    s.lastY = y;
    s.bx = x;
    s.by = y;
    // Gentle water poke right at the entry spot: dimples inward & ripples around the pill.
    const rad = Math.min(34, Math.max(18, Math.min(rect.width, rect.height) * 0.65));
    impulseAt(x, y, variant === "ghost" ? -2.6 : -3.4, rad, true);
    setHovered(true);
    activateWave();
    startLoop();
  };

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (disabled || prefersReducedMotion() || e.pointerType !== "mouse") return;
    const rect = ensureGeometry(e.currentTarget);
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = sim.current;
    const mvx = x - s.lastX;
    const mvy = y - s.lastY;
    s.lastX = x;
    s.lastY = y;
    s.tx = x;
    s.ty = y;

    // Stir the nearby rim subtly as the cursor glides inside the water drop.
    const speed = Math.hypot(mvx, mvy);
    if (speed > 1.5 && s.pts.length) {
      const cap = Math.min(0.65, speed * 0.045);
      for (let i = 0; i < s.pts.length; i++) {
        const pt = s.pts[i];
        const dist = Math.hypot(pt.x - x, pt.y - y);
        if (dist < 42) {
          const wt = 1 - dist / 42;
          const proj = (mvx * pt.nx + mvy * pt.ny) / Math.max(1, speed);
          s.vel[i] += proj * wt * cap;
        }
      }
    }
    startLoop();
  };

  const onLeave = (e: PointerEvent<HTMLElement>) => {
    if (disabled || prefersReducedMotion()) return;
    const s = sim.current;
    if (e.pointerType === "mouse") {
      const rect = ensureGeometry(e.currentTarget);
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      s.tx = x;
      s.ty = y;
      // Signature pull-off wave: the exit rim gently stretches outward after the cursor and ripples home.
      const rad = Math.min(36, Math.max(18, Math.min(rect.width, rect.height) * 0.68));
      impulseAt(x, y, variant === "ghost" ? 3.2 : 4.2, rad, true);
    }
    holdFillRef.current = false;
    s.hovered = false;
    s.pressed = false;
    setHovered(false);
    setPressed(false);
    startLoop();
  };

  const onDown = (e: PointerEvent<HTMLElement>) => {
    if (disabled || prefersReducedMotion()) return;
    setOnLight(Boolean(e.currentTarget.closest(".surface-light")));
    const rect = ensureGeometry(e.currentTarget);
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = sim.current;
    s.pressed = true;
    s.tx = x;
    s.ty = y;
    if (e.pointerType !== "mouse") {
      s.bx = x;
      s.by = y;
    }
    // Whole-pill splash wave: dent under finger, gentle outward swell opposite.
    const rad = Math.min(44, Math.max(22, Math.min(rect.width, rect.height) * 0.78));
    impulseAt(x, y, variant === "ghost" ? -3.4 : -4.6, rad, true);
    impulseAt(rect.width - x, rect.height - y, variant === "ghost" ? 1.8 : 2.6, rad * 1.1, false);
    s.ripActive = true;
    s.ripX = x;
    s.ripY = y;
    s.ripR = 4;
    s.ripMax = Math.max(rect.width, rect.height) * 0.92;
    s.ripAlpha = variant === "primary" ? 0.28 : 0.42;
    setPressed(true);
    activateWave();
    startLoop();
  };

  const onUp = (e: PointerEvent<HTMLElement>) => {
    if (disabled || prefersReducedMotion()) return;
    const s = sim.current;
    const rect = ensureGeometry(e.currentTarget);
    s.pressed = false;
    // Soft upward rebound ripple on release.
    const rad = Math.min(36, Math.max(20, Math.min(rect.width, rect.height) * 0.7));
    impulseAt(s.tx, s.ty, variant === "ghost" ? 2.1 : 2.8, rad, true);
    setPressed(false);
    startLoop();
  };

  const onCancel = () => {
    const s = sim.current;
    holdFillRef.current = false;
    s.hovered = false;
    s.pressed = false;
    setHovered(false);
    setPressed(false);
    startLoop();
  };

  const onKeyClick = (e: MouseEvent<HTMLElement>) => {
    if (e.detail === 0 && !disabled && !prefersReducedMotion()) {
      const rect = ensureGeometry(e.currentTarget);
      const s = sim.current;
      s.tx = rect.width / 2;
      s.ty = rect.height / 2;
      s.bx = s.tx;
      s.by = s.ty;
      s.ripActive = true;
      s.ripX = rect.width / 2;
      s.ripY = rect.height / 2;
      s.ripR = 4;
      s.ripMax = Math.max(rect.width, rect.height) * 0.9;
      s.ripAlpha = 0.35;
      impulseAt(rect.width / 2, 0, -2.5, 28, true);
      impulseAt(rect.width / 2, rect.height, -2.5, 28, true);
      activateWave();
      startLoop();
    }
  };

  const variantClass = `button-${variant}`;
  const sizeClass =
    size === "icon"
      ? "button-icon"
      : size === "sm"
        ? "button-sm"
        : size === "lg"
          ? "button-lg"
          : "button-md";
  const classes = `button ${variantClass} ${sizeClass} ${className}`.trim();

  // Constant SVG gradient IDs per button instance (never changed on variant switch).
  // All base & fill layers stay mounted so browsers never drop a frame re-resolving url(#id).
  const shapeId = `wp-${uid}`;
  const glassBaseId = `wbg-${uid}`;
  const orangeBaseId = `wbo-${uid}`;
  const boneFillId = `wfb-${uid}`;
  const orangeFillId = `wfo-${uid}`;
  const sheenId = `ws-${uid}`;
  const glassRimId = `wrg-${uid}`;
  const orangeRimId = `wro-${uid}`;
  const clipId = `wc-${uid}`;

  const waterSvg = waveBox && !disabled && (
    <svg
      ref={svgRef}
      aria-hidden
      className="water-svg"
      viewBox={`0 0 ${waveBox.w + PAD * 2} ${waveBox.h + PAD * 2}`}
      style={{
        width: `${waveBox.w + PAD * 2}px`,
        height: `${waveBox.h + PAD * 2}px`,
        left: `-${PAD}px`,
        top: `-${PAD}px`,
      }}
    >
      <defs>
        <path ref={shapeRef} id={shapeId} d={waveBox.d} />
        <clipPath id={clipId}>
          <use href={`#${shapeId}`} />
        </clipPath>

        {/* Glass base water body (ghost / secondary) */}
        <linearGradient id={glassBaseId} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor={onLight ? "rgb(13 13 12 / 0.085)" : "rgb(236 232 223 / 0.11)"}
          />
          <stop
            offset="100%"
            stopColor={onLight ? "rgb(13 13 12 / 0.04)" : "rgb(236 232 223 / 0.045)"}
          />
        </linearGradient>

        {/* Signal orange base water body (primary) */}
        <linearGradient id={orangeBaseId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff733b" />
          <stop offset="56%" stopColor="#ff5a1f" />
          <stop offset="100%" stopColor="#e24810" />
        </linearGradient>

        {/* Bone-white hover liquid fill (primary) */}
        <radialGradient ref={boneFillGradRef} id={boneFillId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8f4ed" />
          <stop offset="68%" stopColor="#ece8df" />
          <stop offset="100%" stopColor="rgb(236 232 223 / 0)" />
        </radialGradient>

        {/* Signal orange liquid fill (secondary hover + ghost->primary click pour) */}
        <radialGradient ref={orangeFillGradRef} id={orangeFillId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff7a42" />
          <stop offset="65%" stopColor="#ff5a1f" />
          <stop offset="100%" stopColor="rgb(255 90 31 / 0)" />
        </radialGradient>

        {/* Wet specular meniscus highlight */}
        <radialGradient ref={sheenGradRef} id={sheenId} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgb(255 255 255 / 0.28)" />
          <stop offset="55%" stopColor="rgb(255 255 255 / 0.06)" />
          <stop offset="100%" stopColor="rgb(255 255 255 / 0)" />
        </radialGradient>

        {/* Curved edge glint — glass */}
        <linearGradient id={glassRimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={onLight ? "rgb(13 13 12 / 0.16)" : "rgb(255 255 255 / 0.26)"} />
          <stop offset="55%" stopColor={onLight ? "rgb(13 13 12 / 0.05)" : "rgb(255 255 255 / 0.06)"} />
          <stop offset="100%" stopColor={onLight ? "rgb(13 13 12 / 0.09)" : "rgb(255 255 255 / 0.08)"} />
        </linearGradient>

        {/* Curved edge glint — orange */}
        <linearGradient id={orangeRimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(255 255 255 / 0.55)" />
          <stop offset="55%" stopColor={onLight ? "rgb(13 13 12 / 0.05)" : "rgb(255 255 255 / 0.06)"} />
          <stop offset="100%" stopColor="rgb(140 32 0 / 0.25)" />
        </linearGradient>
      </defs>

      {/* Static base layers cross-faded solely via opacity */}
      <use
        ref={glassBaseUseRef}
        href={`#${shapeId}`}
        fill={`url(#${glassBaseId})`}
        opacity="0"
      />
      <use
        ref={orangeBaseUseRef}
        href={`#${shapeId}`}
        fill={`url(#${orangeBaseId})`}
        opacity="0"
      />

      {/* Inner liquid pours, specular wet sheen, and click meniscus ripple clipped cleanly to the living edge */}
      <g clipPath={`url(#${clipId})`}>
        <use ref={orangeFillUseRef} href={`#${shapeId}`} fill={`url(#${orangeFillId})`} opacity="0" />
        <use ref={boneFillUseRef} href={`#${shapeId}`} fill={`url(#${boneFillId})`} opacity="0" />
        <use ref={sheenUseRef} href={`#${shapeId}`} fill={`url(#${sheenId})`} opacity="0" />
        <circle
          ref={rippleRef}
          fill="none"
          stroke={variant === "primary" ? "rgb(13 13 12 / 0.35)" : "rgb(255 255 255 / 0.45)"}
          strokeWidth="1.6"
          opacity="0"
        />
      </g>

      {/* Glossy rim strokes hugging the moving water surface */}
      <use
        ref={glassRimUseRef}
        href={`#${shapeId}`}
        fill="none"
        stroke={`url(#${glassRimId})`}
        strokeWidth="1.15"
        opacity="0"
      />
      <use
        ref={orangeRimUseRef}
        href={`#${shapeId}`}
        fill="none"
        stroke={`url(#${orangeRimId})`}
        strokeWidth="1.15"
        opacity="0"
      />
    </svg>
  );

  const inner = (
    <>
      {waterSvg}
      <span ref={contentRef} className="button-content">
        {children}
      </span>
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const {
      href,
      prefetch,
      onClick,
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      ref,
      ...anchorProps
    } = rest;

    const handlers = {
      onPointerEnter: (e: PointerEvent<HTMLAnchorElement>) => {
        onEnter(e);
        onPointerEnter?.(e);
      },
      onPointerMove: (e: PointerEvent<HTMLAnchorElement>) => {
        onMove(e);
        onPointerMove?.(e);
      },
      onPointerLeave: (e: PointerEvent<HTMLAnchorElement>) => {
        onLeave(e);
        onPointerLeave?.(e);
      },
      onPointerDown: (e: PointerEvent<HTMLAnchorElement>) => {
        onDown(e);
        onPointerDown?.(e);
      },
      onPointerUp: (e: PointerEvent<HTMLAnchorElement>) => {
        onUp(e);
        onPointerUp?.(e);
      },
      onPointerCancel: (e: PointerEvent<HTMLAnchorElement>) => {
        onCancel();
        onPointerCancel?.(e);
      },
      onClick: (e: MouseEvent<HTMLAnchorElement>) => {
        onKeyClick(e);
        onClick?.(e);
      },
    };

    if (isInternalHref(href)) {
      return (
        <Link
          ref={ref}
          href={href}
          prefetch={prefetch}
          data-hovered={hovered ? "true" : undefined}
          data-pressed={pressed ? "true" : undefined}
          data-wave={waveActive ? "true" : undefined}
          className={classes}
          {...anchorProps}
          {...handlers}
        >
          {inner}
        </Link>
      );
    }

    return (
      <a
        ref={ref}
        href={href}
        data-hovered={hovered ? "true" : undefined}
        data-pressed={pressed ? "true" : undefined}
        data-wave={waveActive ? "true" : undefined}
        className={classes}
        {...anchorProps}
        {...handlers}
      >
        {inner}
      </a>
    );
  }

  const {
    type = "button",
    onClick,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    ref,
    ...buttonProps
  } = rest as ButtonAsButton;

  return (
    <button
      ref={ref}
      type={type}
      data-hovered={hovered ? "true" : undefined}
      data-pressed={pressed ? "true" : undefined}
      data-wave={waveActive ? "true" : undefined}
      className={classes}
      onPointerEnter={(e) => {
        onEnter(e);
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        onMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        onLeave(e);
        onPointerLeave?.(e);
      }}
      onPointerDown={(e) => {
        onDown(e);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        onUp(e);
        onPointerUp?.(e);
      }}
      onPointerCancel={(e) => {
        onCancel();
        onPointerCancel?.(e);
      }}
      onClick={(e) => {
        onKeyClick(e);
        onClick?.(e);
      }}
      {...buttonProps}
    >
      {inner}
    </button>
  );
}
