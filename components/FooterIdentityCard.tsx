"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { profile, siteUrl } from "@/content/profile";
import { haptic } from "@/lib/feedback";
import { Contactless } from "./icons";

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const tiltSpring = { stiffness: 160, damping: 17, mass: 0.6 };

/**
 * 100% visual match to the Hero IdentityCard (same -top-[24%] pop-out portrait,
 * brushed dark carbon base, signal glow, NFC icon, glare, 3D tilt, and QR flip back),
 * rendered without `data-identity-card` so it never conflicts with WhatYouGetTakeover.
 */
export function FooterIdentityCard({ qr }: { qr: ReactNode }) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const isInFooterRef = useRef(false);
  const flipTimerRef = useRef<number | undefined>(undefined);
  const [flipped, setFlipped] = useState(false);
  const [ringKey, setRingKey] = useState(0);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, tiltSpring);
  const sy = useSpring(py, tiltSpring);
  const flip = useSpring(0, { stiffness: 95, damping: 16, mass: 0.95 });

  const rotateY = useTransform(() => sx.get() * 16 + flip.get());
  const rotateX = useTransform(() => sy.get() * -11);
  const glareX = useTransform(sx, [-1, 1], [10, 90]);
  const glareY = useTransform(sy, [-1, 1], [5, 95]);
  const glare = useMotionTemplate`radial-gradient(90% 70% at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.13), transparent 60%)`;
  const portraitX = useTransform(sx, [-1, 1], [-7, 7]);
  const shadowX = useTransform(sx, [-1, 1], [18, -18]);

  useEffect(() => {
    flip.set(flipped ? 180 : 0);
  }, [flipped, flip]);

  // Show front initially; after entering the footer, flip to back after 1.5s.
  // Leaving the footer resets to the front so returning replays the front -> flip sequence.
  useEffect(() => {
    let rafId = 0;

    const clearTimer = () => {
      if (flipTimerRef.current !== undefined) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = undefined;
      }
    };

    const checkVisibility = () => {
      rafId = 0;
      const stage = stageRef.current;
      if (!stage) return;

      const cardRect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const inViewport = cardRect.top < vh * 0.92 && cardRect.bottom > 0;

      // On desktop, the footer is sticky underneath the rounded #voices curtain.
      // Consider the footer entered only once that curtain lifts past the card's upper half.
      const footer = stage.closest("footer");
      const curtain = footer?.previousElementSibling as HTMLElement | null;
      const curtainBottom = curtain ? curtain.getBoundingClientRect().bottom : -Infinity;
      const uncovered = curtainBottom <= cardRect.top + cardRect.height * 0.45;
      const active = inViewport && uncovered;

      if (active && !isInFooterRef.current) {
        isInFooterRef.current = true;
        clearTimer();
        setFlipped(false);
        flipTimerRef.current = window.setTimeout(() => {
          flipTimerRef.current = undefined;
          if (isInFooterRef.current) {
            setFlipped(true);
            setRingKey((n) => n + 1);
          }
        }, reduce ? 0 : 1500);
      } else if (!active && isInFooterRef.current) {
        isInFooterRef.current = false;
        clearTimer();
        setFlipped(false);
      }
    };

    const scheduleCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(checkVisibility);
    };

    scheduleCheck();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearTimer();
    };
  }, [reduce]);

  const pointTo = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || reduce) return;
    px.set(clamp(((clientX - rect.left) / rect.width) * 2 - 1));
    py.set(clamp(((clientY - rect.top) / rect.height) * 2 - 1));
  };

  const settle = () => {
    px.set(0);
    py.set(0);
  };

  const toggle = () => {
    haptic(10);
    if (flipTimerRef.current !== undefined) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = undefined;
    }
    setRingKey((n) => n + 1);
    setFlipped((v) => !v);
  };

  const host = siteUrl.replace(/^https?:\/\//, "");

  return (
    <div className="@container mx-auto w-full max-w-[21.5rem] lg:mx-0">
      <div className="relative pt-[14cqw]">
        {/* Expanding signal wave rings matching Hero IdentityCard */}
        {!reduce && ringKey > 0 && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 grid aspect-[1.586] place-items-center"
          >
            {[0, 1, 2].map((i) => (
              <span
                key={`${ringKey}-${i}`}
                className="signal-ring absolute aspect-square w-[78%] rounded-full border border-signal/50"
                style={{ animationDelay: `${i * 170}ms` }}
              />
            ))}
          </div>
        )}
        <div className="card-stage">
          <div
            ref={stageRef}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={flipped ? "Flip card to the front" : "Flip card to show a QR code"}
            className="relative aspect-[1.586] w-full select-none touch-pan-y outline-none [-webkit-touch-callout:none]"
            onPointerDown={(e) => {
              press.current = { x: e.clientX, y: e.clientY, moved: false };
              if (e.pointerType !== "mouse") pointTo(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              const p = press.current;
              if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) p.moved = true;
              if (e.pointerType === "mouse" || p) pointTo(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              const p = press.current;
              press.current = null;
              if (e.pointerType !== "mouse") settle();
              if (p && !p.moved) toggle();
            }}
            onPointerCancel={() => {
              press.current = null;
              settle();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") settle();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <motion.div
              aria-hidden
              className="absolute inset-x-[8%] -bottom-[9%] h-[30%] rounded-[50%] bg-black/70 blur-2xl"
              style={{ x: shadowX }}
            />
            <motion.div
              className="absolute inset-0"
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            >
              {/* Front face — exact match to Hero IdentityFront */}
              <div className="card-face absolute inset-0">
                <div className="absolute inset-0 overflow-hidden rounded-[5cqw] bg-[linear-gradient(150deg,#22211d_0%,#141412_46%,#0b0b0a_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_1px_rgb(255_255_255/0.05)]">
                  <div className="absolute -right-[10%] -top-[30%] aspect-square w-[70%] rounded-full bg-signal/25 blur-[12cqw]" />
                  <div className="absolute inset-0 opacity-[0.35] [background-image:repeating-linear-gradient(90deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_4cqw)]" />
                  <motion.div className="absolute inset-0 mix-blend-plus-lighter" style={{ background: glare }} />
                </div>

                <div className="absolute -top-[24%] bottom-0 right-0 w-[68%] [clip-path:inset(0_0_0_0_round_0_0_5cqw_0)] [mask-image:linear-gradient(to_right,transparent_8%,#000_42%)]">
                  <motion.div className="absolute inset-0" style={{ x: portraitX }}>
                    <Image
                      src="/img/portrait.webp"
                      alt={`Portrait of ${profile.name}`}
                      fill
                      sizes="(min-width: 1024px) 280px, 68vw"
                      className="origin-bottom scale-[1.04] object-contain object-bottom"
                    />
                  </motion.div>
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

              {/* Back QR face — exact match to Hero Back */}
              <div className="card-face absolute inset-0 overflow-hidden rounded-[5cqw] bg-signal text-ink [transform:rotateY(180deg)] shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
                <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(120%_90%_at_0%_0%,rgb(255_255_255/0.45),transparent_55%)]" />
                <div className="relative flex h-full items-center gap-[6cqw] p-[6.5cqw]">
                  <div className="aspect-square h-full shrink-0 rounded-[3.2cqw] bg-bone p-[3cqw] text-ink shadow-[0_2cqw_5cqw_rgb(0_0_0/0.18)]">
                    {qr}
                  </div>
                  <div className="flex h-full min-w-0 flex-col justify-between py-[1cqw]">
                    <div>
                      <p className="whitespace-nowrap text-[5.6cqw] font-semibold leading-[0.95] tracking-[-0.04em]">
                        Scan to save
                        <br />
                        <span className="font-serif text-[7cqw] font-normal italic tracking-[-0.02em]">
                          my card.
                        </span>
                      </p>
                      <p className="mt-[2.5cqw] break-all text-[2.7cqw] leading-snug text-ink/70">
                        {host}
                      </p>
                    </div>
                    <p className="text-[2.7cqw] text-ink/50">Tap to flip back</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
