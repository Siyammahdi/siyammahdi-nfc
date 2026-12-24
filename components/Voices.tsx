"use client";

import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { voices, type Voice } from "@/content/voices";
import { haptic } from "@/lib/feedback";

// Two seamless loops of the 5 testimonials = endless 10-card curved marquee
const RING = [...voices, ...voices];

// Subtle distinct editorial glass-paper surface tint & accent per client brand
const CARD_STYLE: Record<string, { bg: string; glow: string }> = {
  saad: {
    bg: "bg-[linear-gradient(155deg,rgba(255,255,255,0.96)_0%,rgba(240,239,250,0.93)_100%)]",
    glow: "bg-[radial-gradient(circle_at_88%_12%,rgba(30,27,108,0.09),transparent_60%)]",
  },
  sam: {
    bg: "bg-[linear-gradient(155deg,rgba(255,255,255,0.96)_0%,rgba(235,244,255,0.93)_100%)]",
    glow: "bg-[radial-gradient(circle_at_88%_12%,rgba(0,136,255,0.10),transparent_60%)]",
  },
  foysal: {
    bg: "bg-[linear-gradient(155deg,rgba(255,255,255,0.96)_0%,rgba(235,242,255,0.93)_100%)]",
    glow: "bg-[radial-gradient(circle_at_88%_12%,rgba(1,86,248,0.10),transparent_60%)]",
  },
  fahim: {
    bg: "bg-[linear-gradient(155deg,rgba(255,254,252,0.96)_0%,rgba(248,240,231,0.93)_100%)]",
    glow: "bg-[radial-gradient(circle_at_88%_12%,rgba(154,84,36,0.11),transparent_60%)]",
  },
  shihab: {
    bg: "bg-[linear-gradient(155deg,rgba(255,254,252,0.96)_0%,rgba(251,243,229,0.93)_100%)]",
    glow: "bg-[radial-gradient(circle_at_88%_12%,rgba(229,140,12,0.12),transparent_60%)]",
  },
};

function roleTitleOnly(role: string) {
  return role.split(",")[0]?.trim() || role;
}

/** Authentic company logos with balanced icon-to-typography optical proportions. */
function CompanyBrand({ id }: { id: string }) {
  if (id === "saad") {
    return (
      <div className="flex h-7 items-center gap-2.5">
        <Image
          src="/img/clients/annahda.png"
          alt="An Nahda Academy"
          width={286}
          height={286}
          className="h-[26px] w-auto shrink-0 object-contain"
        />
        <div className="leading-[1.08]">
          <span className="block text-[0.82rem] font-bold tracking-[-0.02em] text-[#1e1b6c]">
            An Nahda
          </span>
          <span className="block text-[0.66rem] font-medium tracking-[0.03em] text-[#4b4875]">
            Academy
          </span>
        </div>
      </div>
    );
  }
  if (id === "sam") {
    return (
      <div className="flex h-7 items-center gap-2.5">
        <Image
          src="/img/clients/sewing-tech.png"
          alt="Sewing Tech International"
          width={420}
          height={290}
          className="h-[26px] w-auto shrink-0 object-contain"
        />
        <div className="leading-[1.08]">
          <span className="block text-[0.8rem] font-bold tracking-[-0.02em] text-[#0c0e12]">
            Sewing Tech
          </span>
          <span className="block text-[0.64rem] font-medium text-[#0074e8]">
            International
          </span>
        </div>
      </div>
    );
  }
  if (id === "foysal") {
    return (
      <div className="flex h-7 items-center">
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
  if (id === "fahim") {
    return (
      <div className="flex h-7 items-center">
        <Image
          src="/img/clients/mettalix.png"
          alt="MettaliX"
          width={1701}
          height={487}
          className="h-[21px] w-auto object-contain object-left"
        />
      </div>
    );
  }
  return (
    <div className="flex h-7 items-center gap-2">
      <Image
        src="/img/uqidev-logo.png"
        alt="Uqidev"
        width={270}
        height={172}
        className="h-[17px] w-auto shrink-0 object-contain"
      />
      <span className="text-[0.86rem] font-extrabold leading-none tracking-[-0.025em] text-[#1f1e1c]">
        UQIDEV
      </span>
    </div>
  );
}

/**
 * Full-width endless curved-arc Story Player testimonials marquee:
 * - Center 50% of the viewport stays 100% razor-sharp (blur: 0px); outer side wings soften gently.
 * - Calm, unhurried reading speed with smooth hover pause, drag/fling inertia, and click-to-center.
 * - Clean Story Player card layout: author profile header -> readable quote centerpiece -> authentic company logo footer.
 */
export function Voices() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const ringRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useReducedMotion();

  const state = useRef({
    scrollPos: 0,
    velocity: 0,
    target: null as number | null,
    speedMul: 1,
    hovered: false,
    dragging: false,
    dragStartX: 0,
    dragStartPos: 0,
    dragMoved: 0,
    lastPx: 0,
    lastTs: 0,
    visible: true,
    stepPx: 398,
    vw: 1280,
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const syncMetrics = () => {
      const vw = window.innerWidth;
      state.current.vw = vw;
      state.current.stepPx = vw >= 1024 ? 412 : vw >= 640 ? 360 : 308;
    };
    syncMetrics();
    window.addEventListener("resize", syncMetrics, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        state.current.visible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(stage);

    let rafId = 0;
    const total = RING.length;
    const BASE_AUTO_SPEED = 0.092; // Calm, unhurried marquee speed (~10.8s per card)

    const tick = (ts: number) => {
      const s = state.current;
      const dt = s.lastTs ? Math.min(0.05, (ts - s.lastTs) / 1000) : 0.016;
      s.lastTs = ts;

      if (s.visible) {
        const wantSpeed = s.hovered || s.dragging || reduce ? 0 : 1;
        s.speedMul += (wantSpeed - s.speedMul) * Math.min(1, dt * 6);

        if (!s.dragging) {
          if (s.target !== null) {
            const diff = s.target - s.scrollPos;
            s.scrollPos += diff * Math.min(1, dt * 7.5);
            if (Math.abs(diff) < 0.004) {
              s.scrollPos = s.target;
              s.target = null;
            }
          } else {
            s.scrollPos += s.velocity * dt;
            s.velocity *= Math.pow(0.08, dt);
            if (Math.abs(s.velocity) < 0.01) s.velocity = 0;
            s.scrollPos += BASE_AUTO_SPEED * s.speedMul * dt;
          }
        }

        const halfVw = Math.max(360, s.vw * 0.5);
        const isWide = s.vw >= 768;
        const arcDrop = isWide ? 76 : 42;
        const maxTilt = isWide ? 11.5 : 7.5;

        for (let i = 0; i < total; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;

          let d = ((i - s.scrollPos) % total + total) % total;
          if (d > total / 2) d -= total;

          const x = d * s.stepPx;
          const absX = Math.abs(x);
          const xNorm = x / halfVw;
          const absNorm = Math.abs(xNorm);

          if (absX > s.vw * 0.85 + 280) {
            el.style.visibility = "hidden";
            continue;
          }

          const y = Math.min(145, xNorm * xNorm * arcDrop) - (isWide ? 18 : 10);
          const rotZ = xNorm * maxTilt;
          const rotY = xNorm * (isWide ? -14 : -8);
          const scale = Math.max(0.78, 1 - Math.min(1.2, absNorm) * 0.14);

          // Center 50% stays 100% crisp (blur: 0px)
          const blurPx = Math.min(3.5, Math.max(0, (absNorm - 0.5) * 7.2));
          const fadeOut = Math.max(
            0,
            Math.min(1, 1 - Math.max(0, absNorm - 0.82) * 2.5),
          );
          const opacity = Math.min(1, fadeOut * (1 - Math.max(0, absNorm - 0.5) * 0.35));
          const zIndex = Math.round(50 - Math.abs(d) * 10);

          el.style.visibility = "visible";
          el.style.zIndex = String(zIndex);
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = blurPx < 0.08 || reduce ? "none" : `blur(${blurPx.toFixed(2)}px)`;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotate(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

          const focus = Math.max(0, Math.min(1, 1 - Math.abs(d) * 1.15));
          const ring = ringRefs.current[i];
          if (ring) {
            ring.style.transform = `scale(${(1 + focus * 0.06).toFixed(3)})`;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", syncMetrics);
    };
  }, [reduce]);

  return (
    <div
      ref={stageRef}
      aria-label="Client testimonials rotating marquee"
      className="relative flex h-[32.5rem] w-full cursor-grab select-none items-center justify-center overflow-hidden [perspective:1400px] active:cursor-grabbing sm:h-[35rem]"
      onMouseEnter={() => {
        state.current.hovered = true;
      }}
      onMouseLeave={() => {
        state.current.hovered = false;
      }}
      onPointerDown={(e) => {
        const s = state.current;
        s.dragging = true;
        s.target = null;
        s.dragStartX = e.clientX;
        s.dragStartPos = s.scrollPos;
        s.dragMoved = 0;
        s.lastPx = e.clientX;
        s.velocity = 0;
      }}
      onPointerMove={(e) => {
        const s = state.current;
        if (!s.dragging) return;
        const dxTotal = e.clientX - s.dragStartX;
        const dx = e.clientX - s.lastPx;
        s.lastPx = e.clientX;
        s.dragMoved = Math.max(s.dragMoved, Math.abs(dxTotal));
        s.scrollPos = s.dragStartPos - dxTotal / s.stepPx;
        s.velocity = Math.max(-5, Math.min(5, (-dx / s.stepPx) * 42));
      }}
      onPointerUp={() => {
        state.current.dragging = false;
      }}
      onPointerCancel={() => {
        state.current.dragging = false;
      }}
    >
      {RING.map((v, i) => {
        const style = CARD_STYLE[v.id] ?? CARD_STYLE.saad;
        return (
          <article
            key={`${v.id}-${i}`}
            ref={(node) => {
              cardRefs.current[i] = node;
            }}
            onClick={() => {
              if (state.current.dragMoved > 10) return;
              const s = state.current;
              const total = RING.length;
              let d = ((i - s.scrollPos) % total + total) % total;
              if (d > total / 2) d -= total;
              if (Math.abs(d) > 0.2) {
                s.target = s.scrollPos + d;
                s.velocity = 0;
                haptic(6);
              }
            }}
            style={{ visibility: "hidden" }}
            className={`absolute flex h-[24.5rem] w-[min(86vw,22rem)] flex-col justify-between overflow-hidden rounded-[26px] border border-white/90 p-6 shadow-[0_18px_36px_-18px_rgb(24_16_12/0.15),0_4px_12px_-4px_rgb(24_16_12/0.06),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-xl will-change-transform sm:h-[26rem] sm:w-[23.5rem] sm:p-7 ${style.bg}`}
          >
            {/* Subtle warm ambient brand glow */}
            <div aria-hidden className={`pointer-events-none absolute inset-0 ${style.glow}`} />

            {/* Clean Story Player top header: author profile */}
            <div className="relative z-10">
              <StoryHeader
                voice={v}
                ringRef={(node) => {
                  ringRefs.current[i] = node;
                }}
              />
            </div>

            {/* Centerpiece client quote — crisp, spacious, effortlessly readable */}
            <div className="relative z-10 my-auto py-4">
              <span
                aria-hidden
                className="pointer-events-none absolute -left-1 -top-3 select-none font-serif text-[4.5rem] leading-none text-signal/25"
              >
                &ldquo;
              </span>
              <blockquote className="relative font-serif text-[1.45rem] leading-[1.32] tracking-[-0.015em] text-[#11100f] sm:text-[1.58rem]">
                {v.quote}
              </blockquote>
            </div>

            {/* Bottom authentic company logo & balanced typography */}
            <div className="relative z-10 flex items-center justify-between border-t border-[#141312]/10 pt-4">
              <CompanyBrand id={v.id} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function StoryHeader({
  voice,
  ringRef,
}: {
  voice: Voice;
  ringRef: (node: HTMLDivElement | null) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        ref={ringRef}
        className="relative size-11 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-[0_6px_14px_-6px_rgb(15_12_10/0.28)] will-change-transform"
      >
        <Image
          src={voice.avatar}
          alt={voice.name}
          fill
          sizes="48px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[0.9375rem] font-semibold leading-tight tracking-[-0.015em] text-[#11100f]">
          {voice.name}
        </p>
        <p className="mt-0.5 truncate text-[0.75rem] text-[#57534e]">
          {roleTitleOnly(voice.role)}
        </p>
      </div>
    </div>
  );
}
