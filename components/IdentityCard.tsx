"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { contact, profile, siteUrl } from "@/content/profile";
import { getActiveCard, subscribeActiveCard } from "@/lib/activeCard";
import { haptic } from "@/lib/feedback";
import { Contactless, Mail, WhatsApp } from "./icons";

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const tiltSpring = { stiffness: 160, damping: 17, mass: 0.6 };
const serverCard = { index: 0, dir: 1, seq: 0 };

export function IdentityCard({ qr }: { qr: ReactNode }) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [flippedOnCard, setFlippedOnCard] = useState<number | null>(null);
  const [tapBursts, setTapBursts] = useState(0);
  const [touched, setTouched] = useState(false);

  // Sync active deck face with Selected Work scroll position (0 = Identity).
  const card = useSyncExternalStore(
    subscribeActiveCard,
    getActiveCard,
    () => serverCard,
  );
  const activeCard = card.index;
  const flipDir = card.dir;
  const flipped = flippedOnCard === activeCard;
  const ringKey = reduce ? 0 : card.seq * 1000 + tapBursts;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, tiltSpring);
  const sy = useSpring(py, tiltSpring);
  const flip = useSpring(0, { stiffness: 110, damping: 15, mass: 0.9 });

  const rotateY = useTransform(() => sx.get() * 16 + flip.get());
  const rotateX = useTransform(() => sy.get() * -11);
  const glareX = useTransform(sx, [-1, 1], [10, 90]);
  const glareY = useTransform(sy, [-1, 1], [5, 95]);
  const glare = useMotionTemplate`radial-gradient(90% 70% at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.13), transparent 60%)`;
  const darkGlare = useMotionTemplate`radial-gradient(90% 70% at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.35), transparent 62%)`;
  const portraitX = useTransform(sx, [-1, 1], [-7, 7]);
  const shadowX = useTransform(sx, [-1, 1], [18, -18]);

  useEffect(() => {
    flip.set(flipped ? 180 : 0);
  }, [flipped, flip]);

  // Android exposes orientation without a permission prompt; iOS does not, so it simply sits still.
  useEffect(() => {
    if (reduce) return;
    const DOE = window.DeviceOrientationEvent as unknown as
      | { requestPermission?: () => Promise<string> }
      | undefined;
    if (!DOE || typeof DOE.requestPermission === "function") return;
    if (!window.matchMedia("(pointer: coarse)").matches) return;

    let base: { b: number; g: number } | null = null;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null || press.current) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      base.b += (e.beta - base.b) * 0.015;
      base.g += (e.gamma - base.g) * 0.015;
      px.set(clamp((e.gamma - base.g) / 22));
      py.set(clamp((e.beta - base.b) / 22));
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [reduce, px, py]);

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
    setTouched(true);
    setTapBursts((n) => n + 1);
    setFlippedOnCard((cur) => (cur === activeCard ? null : activeCard));
  };

  return (
    <div className="@container mx-auto w-full max-w-[25rem]">
      <div className="relative pt-[17cqw]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 grid aspect-[1.586] place-items-center"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={`${ringKey}-${i}`}
              className="signal-ring absolute aspect-square w-[78%] rounded-full border border-signal/50"
              style={{ animationDelay: `${(ringKey === 0 ? 120 : 0) + i * 170}ms` }}
            />
          ))}
        </div>

        <div className="float">
          <div className="card-stage">
            <div
              ref={stageRef}
              data-identity-card
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={flipped ? "Flip card to the front" : "Flip card to show a QR code"}
              className="relative aspect-[1.586] w-full select-none touch-pan-y outline-none [-webkit-touch-callout:none]"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("a")) return;
                press.current = { x: e.clientX, y: e.clientY, moved: false };
                if (e.pointerType !== "mouse") pointTo(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                const p = press.current;
                if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) p.moved = true;
                if (e.pointerType === "mouse" || p) pointTo(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                if ((e.target as HTMLElement).closest("a")) return;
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
                if ((e.target as HTMLElement).closest("a")) return;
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
              <div className="card-intro absolute inset-0">
                <motion.div
                  className="absolute inset-0"
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                >
                  <div className="card-face absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                    <AnimatePresence mode="wait" initial={false} custom={flipDir}>
                      <motion.div
                        key={activeCard}
                        custom={flipDir}
                        className="absolute inset-0"
                        initial={
                          reduce
                            ? { opacity: 0 }
                            : {
                                rotateY: flipDir * -88,
                                rotateZ: flipDir * -2.2,
                                scale: 0.93,
                                opacity: 0.45,
                              }
                        }
                        animate={{
                          rotateY: 0,
                          rotateZ: 0,
                          scale: 1,
                          opacity: 1,
                        }}
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : {
                                rotateY: flipDir * 88,
                                rotateZ: flipDir * 2.2,
                                scale: 0.93,
                                opacity: 0.45,
                              }
                        }
                        transition={
                          reduce
                            ? { duration: 0.2 }
                            : {
                                rotateY: { type: "spring", stiffness: 210, damping: 20, mass: 0.85 },
                                rotateZ: { type: "spring", stiffness: 210, damping: 20, mass: 0.85 },
                                scale: { type: "spring", stiffness: 260, damping: 22 },
                                opacity: { duration: 0.18 },
                              }
                        }
                      >
                        {activeCard === 0 && <IdentityFront glare={glare} portraitX={portraitX} />}
                        {activeCard === 1 && <OwnershipFront glare={darkGlare} />}
                        {activeCard === 2 && <AdaptabilityFront glare={glare} />}
                        {activeCard === 3 && <BuildFront glare={darkGlare} />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <Back qr={qr} />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p
        data-sidebar-chrome
        className="label fade-up mt-5 flex items-center justify-center gap-2 text-dim transition-opacity duration-500"
        style={{ animationDelay: "1500ms", opacity: touched ? 0 : undefined }}
        aria-hidden
      >
        <span className="inline-block size-1 rounded-full bg-signal" />
        Tap the card
      </p>
    </div>
  );
}

/* ——— Card 1: Identity (default + returns after projects) ——— */
function IdentityFront({
  glare,
  portraitX,
}: {
  glare: MotionValue<string>;
  portraitX: MotionValue<number>;
}) {
  return (
    <div className="absolute inset-0">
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
            preload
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
  );
}

/* ——— Card 2: Ownership (warm bone matte pass) ——— */
function OwnershipFront({ glare }: { glare: MotionValue<string> }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[5cqw] bg-[linear-gradient(155deg,#f5f1e8_0%,#ece8df_52%,#e0dbd0_100%)] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.85),inset_0_0_0_1px_rgb(13_13_12/0.08)]">
      {/* Subtle architectural accent spine & warm ambient glow */}
      <div className="absolute inset-y-0 left-0 w-[1.4cqw] bg-signal" />
      <div className="absolute -right-[18%] -top-[35%] aspect-square w-[68%] rounded-full bg-signal/12 blur-[10cqw]" />
      <motion.div className="absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />

      <div className="relative flex h-full flex-col justify-between p-[6.5cqw] pl-[7.5cqw]">
        <div className="flex items-center justify-between gap-[2cqw]">
          <span className="text-[2.4cqw] font-semibold uppercase tracking-[0.16em] text-ink/55">
            Full ownership
          </span>
          <span className="size-[1.8cqw] rounded-full bg-signal" aria-hidden />
        </div>

        <p className="max-w-[14ch] text-[7.4cqw] font-semibold leading-[0.96] tracking-[-0.045em] text-ink">
          One owner,{" "}
          <span className="font-serif text-[8cqw] font-normal italic tracking-[-0.02em] text-signal">
            start to finish
          </span>
        </p>

        <div className="flex items-end justify-between gap-[3cqw]">
          <p className="max-w-[33ch] text-[2.65cqw] leading-[1.35] text-ink/68">
            Planning, development, deployment, fixes. Nothing falls between people.
          </p>
          <span className="pill-light shrink-0 whitespace-nowrap rounded-full px-[2.4cqw] py-[0.9cqw] text-[2.1cqw] font-medium text-ink/75">
            Valid: Always
          </span>
        </div>
      </div>
    </div>
  );
}

/* ——— Card 3: Adaptability (carbon grid + signal serif) ——— */
function AdaptabilityFront({ glare }: { glare: MotionValue<string> }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[5cqw] bg-[linear-gradient(148deg,#191714_0%,#11100e_58%,#0a0908_100%)] text-bone shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_0_0_1px_rgb(255_90_31/0.2)]">
      {/* Subtle precision dot grid + warm lower-right glow */}
      <div className="absolute inset-0 opacity-[0.45] [background-image:radial-gradient(rgb(236_232_223/0.12)_1px,transparent_1px)] [background-size:3.8cqw_3.8cqw]" />
      <div className="absolute -bottom-[28%] -right-[14%] aspect-square w-[74%] rounded-full bg-signal/26 blur-[11cqw]" />
      <motion.div className="absolute inset-0 mix-blend-plus-lighter" style={{ background: glare }} />

      <div className="relative flex h-full flex-col justify-between p-[6.5cqw]">
        <div className="flex items-center justify-between">
          <span className="text-[2.4cqw] font-semibold uppercase tracking-[0.16em] text-signal">
            Any stack
          </span>
          <Contactless className="size-[4.2cqw] text-bone/35" strokeWidth={1.6} />
        </div>

        <p className="text-[6.8cqw] font-semibold leading-[1.0] tracking-[-0.045em] text-bone">
          Tools change fast.
          <br />
          <span className="font-serif text-[7.6cqw] font-normal italic tracking-[-0.02em] text-signal">
            I adapt faster.
          </span>
        </p>

        <div className="flex items-end justify-between gap-[3cqw]">
          <p className="max-w-[30ch] text-[2.55cqw] leading-[1.34] text-bone/65">
            TypeScript and web are my core. New tools and skills, learned when the project needs them.
          </p>
          <span className="pill shrink-0 whitespace-nowrap rounded-full px-[2.2cqw] py-[0.85cqw] text-[2cqw] font-medium text-bone/85">
            AI-assisted, human-verified
          </span>
        </div>
      </div>
    </div>
  );
}

/* ——— Card 4: What I build (bold signal statement card with quick Email / WhatsApp) ——— */
function BuildFront({ glare }: { glare: MotionValue<string> }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[5cqw] bg-[linear-gradient(148deg,#ff7038_0%,var(--color-signal)_52%,#d9440d_100%)] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.36),inset_0_-3px_12px_rgb(120_28_0/0.28)]">
      <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(120%_90%_at_0%_0%,rgb(255_255_255/0.42),transparent_58%)]" />
      <motion.div className="absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />

      <div className="relative flex h-full flex-col justify-between p-[6cqw]">
        <span className="text-[2.4cqw] font-semibold uppercase tracking-[0.16em] text-ink/65">
          What I build
        </span>

        <ul className="space-y-[0.7cqw] text-[6.1cqw] font-semibold leading-[1.03] tracking-[-0.045em] text-ink">
          <li>Web products</li>
          <li>Business systems</li>
          <li className="font-serif text-[6.8cqw] font-normal italic tracking-[-0.02em]">
            AI automation
          </li>
        </ul>

        <div className="flex items-center justify-between gap-[2.5cqw] border-t border-ink/18 pt-[2.8cqw]">
          <p className="max-w-[20ch] text-[2.45cqw] font-medium leading-[1.24] text-ink/80">
            Building something that has to last?
          </p>
          <div className="flex shrink-0 items-center gap-[1.5cqw]">
            <a
              href={`mailto:${contact.email}`}
              aria-label="Email Siyam"
              onClick={(e) => {
                e.stopPropagation();
                haptic(8);
              }}
              className="pill-dark grid size-[7.8cqw] place-items-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 active:scale-95"
            >
              <Mail className="size-[3.6cqw]" />
            </a>
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Siyam"
              onClick={(e) => {
                e.stopPropagation();
                haptic(8);
              }}
              className="pill-dark grid size-[7.8cqw] place-items-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 active:scale-95"
            >
              <WhatsApp className="size-[3.6cqw]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Back({ qr }: { qr: ReactNode }) {
  const host = siteUrl.replace(/^https?:\/\//, "");
  return (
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
          <p className="text-[2.7cqw] text-ink/50">
            Tap to flip back
          </p>
        </div>
      </div>
    </div>
  );
}
