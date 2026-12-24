"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent, type RefObject } from "react";

export type LanyardControl = {
  /** 0 = completely outside the top edge of the screen, 1 = resting hanging position. */
  drop: number;
  /** 0 = normal badge size, 1 = zoomed to fill full viewport. */
  zoom: number;
  /** Opacity of photo, chevron pattern, holder sleeve, and text (fades out before full zoom). */
  contentFade: number;
  /** Opacity of woven strap & metal swivel clip. */
  strapFade: number;
  /** Runs physics RAF strictly while visible on screen. */
  active: boolean;
};

const CARD_W = 248;
const CARD_H = 344;
const STRAP_W = 22;
const STRAP_LEN_MAX = 720;

/**
 * Ultra-smooth, 100% GPU-composited hanging office ID badge (React Bits Lanyard feel):
 * - ZERO layout mutations (no height/top/left writes inside tick()).
 * - Single fixed woven strap attached straight to the silver swivel clasp so it never separates.
 * - Drops directly from outside the top viewport edge synced to scroll (no triple-lag damping).
 * - Smooth damped two-link pendulum swing + drag/flick support.
 */
export function OfficeLanyardCard({
  controlRef,
  className = "",
}: {
  controlRef: RefObject<LanyardControl>;
  className?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const clipUnitRef = useRef<HTMLDivElement>(null);
  const cardPivotRef = useRef<HTMLDivElement>(null);
  const cardBodyRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const cardFaceRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const phys = useRef({
    w: 420,
    h: 820,
    centerLocalX: 210,
    centerLocalY: 410,
    prevDrop: 0,
    theta: 0,
    vTheta: 0,
    cardTheta: 0,
    vCardTheta: 0,
    yaw: 0,
    vYaw: 0,
    dragging: false,
    dragX: 0,
    dragY: 0,
    lastPx: 0,
    time: 0,
    prevTs: 0,
    wasActive: false,
  });

  useEffect(() => {
    const syncLayout = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      phys.current.w = r.width || 420;
      phys.current.h = r.height || 820;
      phys.current.centerLocalX = window.innerWidth * 0.5 - r.left;
      phys.current.centerLocalY = window.innerHeight * 0.5 - r.top;
    };

    syncLayout();
    window.addEventListener("resize", syncLayout, { passive: true });

    let rafId = 0;

    const tick = (ts: number) => {
      const ctrl = controlRef.current;
      const p = phys.current;

      const dt = p.prevTs ? Math.min(0.032, (ts - p.prevTs) / 1000) : 0.016;
      p.prevTs = ts;

      if (ctrl && ctrl.active) {
        if (!p.wasActive) {
          syncLayout();
          p.wasActive = true;
          p.prevDrop = ctrl.drop;
          p.theta = 0;
          p.vTheta = 0;
          p.cardTheta = 0;
          p.vCardTheta = 0;
          p.yaw = 0;
          p.vYaw = 0;
        }

        const w = p.w;
        const h = p.h;
        const anchorX = w * 0.52;
        const anchorY = -20;
        const restClipY = Math.min(250, Math.max(155, h * 0.25));
        // Starts completely above the top outside edge of the viewport!
        const startClipY = -(CARD_H + 140);

        p.time += dt;

        // Direct scroll-synced vertical drop (already smoothed by Lenis + useSpring — zero triple lag!).
        const dropVel = (ctrl.drop - p.prevDrop) / Math.max(0.008, dt);
        p.prevDrop = ctrl.drop;

        const zooming = ctrl.zoom > 0.02;
        const clipBaseY = p.dragging
          ? Math.max(80, Math.min(h * 0.62, p.dragY))
          : startClipY + ctrl.drop * (restClipY - startClipY);
        // Physical pendulum arm only engages below the top anchor; while descending from
        // outside the top viewport edge, clipY follows clipBaseY directly with zero clamp snap!
        const armLen = Math.max(0, clipBaseY - anchorY);

        // Gentle swing impulse driven directly by real scroll speed + soft breeze.
        if (!p.dragging && !zooming && armLen > 10) {
          const push = Math.max(-0.55, Math.min(0.55, dropVel * 0.18));
          p.vTheta += push * dt * 7;
          p.vCardTheta += push * dt * 4;
        }

        const breeze =
          zooming || armLen < 20
            ? 0
            : Math.sin(p.time * 1.1) * 0.14 + Math.cos(p.time * 0.65) * 0.07;

        if (p.dragging) {
          const dx = p.dragX - anchorX;
          const dy = Math.max(60, p.dragY - anchorY);
          const dragAngle = Math.max(-0.58, Math.min(0.58, Math.atan2(dx, dy)));
          p.vTheta += (dragAngle - p.theta) * 26 * dt - p.vTheta * 9 * dt;
          p.theta += p.vTheta * dt;
        } else {
          const restore = -(zooming ? 36 : 11) * Math.sin(p.theta);
          const damp = -(zooming ? 12 : 2.1) * p.vTheta;
          p.vTheta += (restore + damp + breeze) * dt;
          p.theta = Math.max(-0.62, Math.min(0.62, p.theta + p.vTheta * dt));
        }

        // Secondary swivel lag on the badge itself.
        const targetCardAngle = zooming || armLen < 20 ? 0 : p.theta * 0.92;
        p.vCardTheta +=
          ((targetCardAngle - p.cardTheta) * (zooming ? 34 : 15) -
            p.vCardTheta * (zooming ? 12 : 3.2) -
            p.vTheta * (zooming ? 0 : 1.0)) *
          dt;
        p.cardTheta = Math.max(-0.7, Math.min(0.7, p.cardTheta + p.vCardTheta * dt));

        // Gentle 3D Y flutter.
        const targetYaw =
          zooming || armLen < 20 ? 0 : -p.vTheta * 0.14 + Math.sin(p.time * 0.8) * 0.02;
        p.vYaw += ((targetYaw - p.yaw) * 12 - p.vYaw * 4.2) * dt;
        p.yaw += p.vYaw * dt;

        // C1-continuous descent from off-screen top into the exact pendulum arc (zero pop/snap!).
        const clipX = anchorX + Math.sin(p.theta) * armLen;
        const clipY = clipBaseY - (1 - Math.cos(p.theta)) * armLen;

        const z = Math.max(0, Math.min(1, ctrl.zoom));
        const zEase = z * z * (3 - 2 * z);
        const finalClipX = clipX + (p.centerLocalX - clipX) * zEase;
        const finalClipY = clipY + (p.centerLocalY - CARD_H * 0.52 - clipY) * zEase;

        const swingBlend = Math.min(1, armLen / 90);
        const strapDeg = (-p.theta * 180) / Math.PI * swingBlend;
        const strapAlpha = Math.max(0, Math.min(1, ctrl.strapFade));

        // ONE single GPU transform moves both the swivel clasp AND attached woven strap around (0, 0)!
        if (clipUnitRef.current) {
          clipUnitRef.current.style.opacity = strapAlpha.toFixed(3);
          clipUnitRef.current.style.transform = `translate3d(${finalClipX.toFixed(1)}px, ${(finalClipY - z * 90).toFixed(1)}px, 0) rotate(${(strapDeg * (1 - zEase)).toFixed(2)}deg)`;
        }

        // Badge pivots cleanly from the exact same clasp origin, then straightens & zooms to fill viewport.
        const cardDeg = ((-p.cardTheta * 180) / Math.PI) * swingBlend * (1 - zEase);
        const yawDeg = ((p.yaw * 180) / Math.PI) * (1 - zEase);
        const maxScale =
          Math.max(window.innerWidth / CARD_W, window.innerHeight / CARD_H) * 1.38;
        const scale = 1 + Math.pow(z, 1.85) * (maxScale - 1);

        if (cardPivotRef.current) {
          cardPivotRef.current.style.transform = `translate3d(${finalClipX.toFixed(1)}px, ${finalClipY.toFixed(1)}px, 0) rotate(${cardDeg.toFixed(2)}deg)`;
        }
        if (cardBodyRef.current) {
          cardBodyRef.current.style.transform = `translate3d(-50%, 16px, 0) rotateY(${yawDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        }

        const cFade = Math.max(0, Math.min(1, ctrl.contentFade));
        if (holderRef.current) {
          holderRef.current.style.opacity = cFade.toFixed(3);
        }
        if (cardFaceRef.current) {
          cardFaceRef.current.style.opacity = cFade.toFixed(3);
        }
        if (glareRef.current) {
          const shiftX = yawDeg * 2.2 + p.theta * 32;
          glareRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
        }
      } else if (p.wasActive) {
        p.wasActive = false;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncLayout);
    };
  }, [controlRef]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const ctrl = controlRef.current;
    if (!ctrl || ctrl.zoom > 0.04) return;
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const p = phys.current;
    p.dragging = true;
    p.dragX = e.clientX - r.left;
    p.dragY = e.clientY - r.top - CARD_H * 0.3;
    p.lastPx = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = phys.current;
    if (!p.dragging) return;
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const dx = e.clientX - p.lastPx;
    p.lastPx = e.clientX;
    p.dragX = e.clientX - r.left;
    p.dragY = e.clientY - r.top - CARD_H * 0.3;
    p.vYaw += dx * 0.02;
    p.vCardTheta += dx * 0.006;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={stageRef}
      className={`relative h-full w-full select-none [perspective:1200px] ${className}`}
    >
      {/* Swivel clasp + fixed woven lanyard strap extending straight up off-screen (ZERO layout thrashing!) */}
      <div
        ref={clipUnitRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 h-0 w-0 will-change-transform"
        style={{
          opacity: 0,
          transformOrigin: "0px 0px",
          transform: "translate3d(200px, -600px, 0)",
        }}
      >
        {/* Fixed-height woven strap anchored cleanly behind the clasp */}
        <div
          style={{
            width: STRAP_W,
            height: STRAP_LEN_MAX,
            left: -STRAP_W / 2,
            bottom: 24,
          }}
          className="absolute overflow-hidden bg-[linear-gradient(90deg,#151f49_0%,#253674_32%,#344a99_50%,#22326b_68%,#131c42_100%)] shadow-[6px_0_16px_rgb(0_0_0/0.38)]"
        >
          <div className="absolute inset-y-0 left-[2px] w-px border-l border-dashed border-[#c8d4ff]/35" />
          <div className="absolute inset-y-0 right-[2px] w-px border-r border-dashed border-[#0d1430]/55" />
          <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(45deg,rgb(255_255_255/0.2)_0_1px,transparent_1px_5px)]" />
        </div>

        {/* Metallic silver swivel clasp centered right on the (0, 0) pivot */}
        <div className="absolute left-0 top-0 flex -translate-x-1/2 -translate-y-[32px] flex-col items-center">
          <div className="h-4 w-7 rounded-t-[4px] border border-white/40 bg-[linear-gradient(180deg,#f0f3f8_0%,#8b93a3_48%,#d8dde8_100%)] shadow-[0_3px_8px_rgb(0_0_0/0.45)]" />
          <div className="h-3 w-3 rounded-full border border-white/40 bg-[linear-gradient(90deg,#7c8596_0%,#f5f7fb_50%,#5f6778_100%)]" />
          <div className="-mt-0.5 h-4 w-3.5 rounded-b-full border border-white/45 bg-[linear-gradient(90deg,#9aa3b2_0%,#f4f6fa_50%,#6d7686_100%)] shadow-[0_4px_10px_rgb(0_0_0/0.45)]" />
        </div>
      </div>

      {/* Swinging card pivot */}
      <div
        ref={cardPivotRef}
        className="absolute left-0 top-0 will-change-transform [transform-style:preserve-3d]"
        style={{ transformOrigin: "0px 0px", transform: "translate3d(200px, -600px, 0)" }}
      >
        <div
          ref={cardBodyRef}
          role="presentation"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ width: CARD_W, height: CARD_H, transformOrigin: "50% 52%" }}
          className="pointer-events-auto relative cursor-grab touch-none will-change-transform [transform-style:preserve-3d] active:cursor-grabbing"
        >
          {/* Clear glossy plastic badge holder shell */}
          <div
            ref={holderRef}
            aria-hidden
            className="pointer-events-none absolute -inset-[9px] -top-[28px] rounded-[18px] border border-white/40 bg-[linear-gradient(145deg,rgb(255_255_255/0.22)_0%,rgb(255_255_255/0.05)_42%,rgb(255_255_255/0.16)_100%)] shadow-[0_24px_48px_-16px_rgb(0_0_0/0.72),inset_0_1px_1px_rgb(255_255_255/0.6),inset_0_-1px_1px_rgb(0_0_0/0.2)]"
          >
            <div className="mx-auto mt-[8px] h-[11px] w-[52px] rounded-full border border-white/30 bg-black/35 shadow-[inset_0_2px_4px_rgb(0_0_0/0.5)]" />
            <div className="absolute inset-x-[4px] bottom-[5px] top-[24px] rounded-[12px] border border-white/20" />
          </div>

          {/* Pure matte white card body — matches exact physical Techwitpro office ID card */}
          <div className="absolute inset-0 overflow-hidden rounded-[12px] bg-[#f5f2eb]">
            <div ref={cardFaceRef} className="absolute inset-0 flex flex-col">
              {/* Top half (54%): exact muted slate-indigo interlocking chevron pattern + suit cutout */}
              <div className="relative h-[54%] overflow-hidden bg-[#6d668b]">
                <svg
                  aria-hidden
                  viewBox="0 0 248 186"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <g fill="#534c70" opacity="0.62">
                    {/* Row 1 bold interlocking forward chevrons (exact printed badge rhythm) */}
                    <path d="M-28 -18h40l36 52-36 52h-40l36-52z" />
                    <path d="M44 -18h40l36 52-36 52H44l36-52z" />
                    <path d="M116 -18h40l36 52-36 52h-40l36-52z" />
                    <path d="M188 -18h40l36 52-36 52h-40l36-52z" />
                    {/* Row 2 offset half-pitch interlocking forward chevrons */}
                    <path d="M8 92h40l36 52-36 52H8l36-52z" />
                    <path d="M80 92h40l36 52-36 52H80l36-52z" />
                    <path d="M152 92h40l36 52-36 52h-40l36-52z" />
                    <path d="M224 92h40l36 52-36 52h-40l36-52z" />
                  </g>
                </svg>
                <Image
                  src="/img/id-portrait.png"
                  alt="Siyam Mahdi office ID portrait"
                  fill
                  loading="eager"
                  decoding="sync"
                  quality={95}
                  sizes="260px"
                  className="object-contain object-bottom px-2 pt-3"
                />
              </div>

              {/* Bottom half (46%): exact Techwitpro office ID typography, metadata, divider & real logo */}
              <div className="flex flex-1 flex-col justify-between bg-[#f5f2eb] px-[18px] pb-[13px] pt-[14px] text-[#222c63]">
                <div>
                  <p className="text-[30px] font-extrabold leading-[0.9] tracking-[-0.02em] text-[#222c63]">
                    SIYAM
                    <br />
                    MAHDI
                  </p>
                  <p className="mt-[8px] text-[12.5px] font-semibold tracking-[-0.01em] text-[#2a2c34]">
                    Fullstack Developer
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[8.5px] font-semibold tracking-[0.01em] text-[#353740]">
                    <span>Id no:BD2501008</span>
                    <span>Blood Group: B-</span>
                  </div>

                  <div className="my-[7px] h-px bg-[#222c63]/45" />

                  <div className="mt-[2px] flex items-center justify-center">
                    <Image
                      src="/img/techwitpro-logo-navy.png"
                      alt="Techwitpro"
                      width={587}
                      height={78}
                      loading="eager"
                      decoding="sync"
                      className="h-auto w-[206px] max-w-full object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Static pre-painted glossy glare shifted strictly via GPU transform */}
              <div
                ref={glareRef}
                aria-hidden
                className="pointer-events-none absolute -inset-x-12 inset-y-0 bg-[radial-gradient(65%_55%_at_50%_26%,rgb(255_255_255/0.26),transparent_62%)] will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
