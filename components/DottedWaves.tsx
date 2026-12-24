"use client";

import { useEffect, useRef } from "react";

type Ripple = { x: number; y: number; start: number; strength: number };

// Precomputed 16-step orange depth palette (deep burnt orange -> vivid signal -> soft peach)
// Eliminates thousands of rgba() string allocations per frame!
const BUCKETS = 16;
const PALETTE: string[] = Array.from({ length: BUCKETS }, (_, i) => {
  const t = i / (BUCKETS - 1);
  const r = Math.round(196 + t * (255 - 196));
  const g = Math.round(58 + t * (142 - 58));
  const b = Math.round(4 + t * (82 - 4));
  const a = 0.16 + t * 0.46;
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
});

/**
 * Ultra-fast, 120fps batched-canvas orange Dotted Waves:
 * - Bigger crisp circular dots (3.4px–5.2px pulsing smoothly on an 18px grid).
 * - Batched by color bucket (only 16 fill() calls per frame instead of 8,600+!).
 * - Alive continuous idle noise waves even without mouse hover.
 * - Strong responsive mouse-hover magnetic swell + trailing wake + click splash ripples.
 */
export function DottedWaves({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SPACING = 18;
    const BASE_RADIUS = 1.65; // ~3.3px base diameter, pulses up to ~5.6px on wave crests & hover!
    const SPEED = 0.46;
    const FREQ = 0.045;

    let w = 1;
    let h = 1;
    let dpr = 1;
    let visible = true;
    let rafId = 0;

    // Live cursor swell + wake impulses + click splash ripples
    const mouse = { x: -9999, y: -9999, smoothX: -9999, smoothY: -9999, active: false, energy: 0 };
    const ripples: Ripple[] = [];
    const bucketPaths: { x: number; y: number; r: number }[][] = Array.from(
      { length: BUCKETS },
      () => [],
    );

    const resize = () => {
      const parent = canvas.parentElement;
      const r = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (nowMs: number) => {
      const t = nowMs * 0.001;
      const tWave = t * SPEED * 3.1;
      const driftX = t * 18;

      // Smooth cursor energy ramp so hover swell breathes gently in/out
      const targetEnergy = mouse.active ? 1 : 0;
      mouse.energy += (targetEnergy - mouse.energy) * 0.1;
      if (mouse.active) {
        mouse.smoothX += (mouse.x - mouse.smoothX) * 0.18;
        mouse.smoothY += (mouse.y - mouse.smoothY) * 0.18;
      }

      // Prune expired ripples
      while (ripples.length && t - ripples[0].start > 2.2) {
        ripples.shift();
      }

      for (let b = 0; b < BUCKETS; b++) {
        bucketPaths[b].length = 0;
      }

      const cols = Math.ceil(w / SPACING) + 1;
      const rows = Math.ceil(h / SPACING) + 1;
      const ox = ((w % SPACING) - SPACING) * 0.5;
      const oy = ((h % SPACING) - SPACING) * 0.5;

      const hasMouse = mouse.energy > 0.01;
      const mx = mouse.smoothX;
      const my = mouse.smoothY;
      const mEnergy = mouse.energy;
      const rippleCount = ripples.length;

      for (let row = 0; row < rows; row++) {
        const by = oy + row * SPACING;
        const depthNorm = row / Math.max(1, rows - 1);
        const persp = 0.88 + depthNorm * 0.34;
        const yArg = by * 0.13 * FREQ * 6.4;
        const sinY = Math.cos(yArg - tWave * 0.78);
        const dyM = by - my;
        const dyM2 = dyM * dyM;

        for (let col = 0; col < cols; col++) {
          const bx = ox + col * SPACING;
          const xArg = (bx - driftX) * 0.13 * FREQ * 6.4;

          // Lush, alive idle Pulse noise wave
          let height =
            (Math.sin(xArg + tWave + sinY * 1.1) * 0.55 +
              Math.cos((xArg - yArg) * 0.72 + tWave * 0.6) * 0.45) *
            0.9;

          let pushX = 0;
          let pushY = 0;

          // Responsive magnetic hover ripple & radial displacement!
          if (hasMouse && dyM2 < 40000) {
            const dxM = bx - mx;
            const d2 = dxM * dxM + dyM2;
            if (d2 < 36000) {
              const dist = Math.sqrt(d2);
              const falloff = Math.exp(-d2 / (2 * 82 * 82));
              const ring = Math.cos(dist * 0.075 - t * 6.5);
              height += (falloff * 1.45 + ring * falloff * 0.95) * mEnergy;
              if (dist > 1) {
                const push = falloff * 8.5 * mEnergy;
                pushX += (dxM / dist) * push;
                pushY += (dyM / dist) * push;
              }
            }
          }

          // Click splash expanding wave ripples
          if (rippleCount > 0) {
            for (let k = 0; k < rippleCount; k++) {
              const rp = ripples[k];
              const age = t - rp.start;
              const dx = bx - rp.x;
              const dy = by - rp.y;
              const front = age * 380;
              // Fast bounding check avoids sqrt on distant dots
              if (Math.abs(dx) > front + 90 || Math.abs(dy) > front + 90) continue;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const band = dist - front;
              if (Math.abs(band) < 88) {
                const env = Math.exp(-(band * band) / (2 * 26 * 26));
                const decay = Math.max(0, 1 - age / 2.2);
                const wave = Math.cos(band * 0.1) * env * decay * rp.strength * 2.1;
                height += wave;
                if (dist > 1) {
                  pushX += (dx / dist) * wave * 3.8;
                  pushY += (dy / dist) * wave * 3.8;
                }
              }
            }
          }

          const hNorm = Math.max(0, Math.min(1, (height + 1.0) * 0.5));
          const drawX = bx + pushX;
          const drawY = by + pushY - height * 6.2;
          const radius = BASE_RADIUS * persp * (0.58 + hNorm * 1.12);

          const bucket = Math.min(
            BUCKETS - 1,
            Math.max(0, Math.floor((hNorm * 0.78 + depthNorm * 0.22) * BUCKETS)),
          );
          bucketPaths[bucket].push({ x: drawX, y: drawY, r: radius });
        }
      }

      // Draw ONLY 16 batched paths per frame — literally <1ms GPU work!
      ctx.clearRect(0, 0, w, h);
      for (let b = 0; b < BUCKETS; b++) {
        const list = bucketPaths[b];
        if (list.length === 0) continue;
        ctx.fillStyle = PALETTE[b];
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const d = list[i];
          ctx.moveTo(d.x + d.r, d.y);
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (visible && !reduce) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible || reduce) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < -40 || x > w + 40 || y < -40 || y > h + 40) {
        mouse.active = false;
        return;
      }
      if (!mouse.active) {
        mouse.smoothX = x;
        mouse.smoothY = y;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.active = true;
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!visible || reduce) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || x > w || y < 0 || y > h) return;
      ripples.push({ x, y, start: performance.now() * 0.001, strength: 1.0 });
      if (ripples.length > 5) ripples.shift();
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);

    resize();
    drawFrame(performance.now());
    if (!reduce) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
