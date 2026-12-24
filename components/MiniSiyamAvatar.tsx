"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/**
 * Mini Siyam, alive in the footer: a looping animated avatar
 * (blink, tilt, glance, wave) sitting beside the heading with a
 * small speech bubble, so the eye lands on him before the chat.
 */
export function MiniSiyamAvatar() {
  const reduce = useReducedMotion();

  return (
    <div className="relative shrink-0">
      {/* Warm spotlight behind him */}
      <div
        aria-hidden
        className="absolute inset-0 -z-0 scale-125 rounded-full bg-signal/25 blur-2xl"
      />
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.6, ease: "easeInOut" }}
        className="relative"
      >
        {reduce ? (
          <Image
            src="/img/mini-siyam.png"
            alt="Mini Siyam, the cartoon version of Siyam"
            width={384}
            height={384}
            className="size-28 object-contain drop-shadow-[0_18px_28px_rgb(0_0_0/0.45)] sm:size-32"
          />
        ) : (
          <video
            src="/img/mini-siyam.webm"
            poster="/img/mini-siyam-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Mini Siyam, the cartoon version of Siyam, waving hello"
            className="size-28 object-contain drop-shadow-[0_18px_28px_rgb(0_0_0/0.45)] sm:size-32"
          />
        )}
      </motion.div>

      {/* Speech bubble */}
      <motion.p
        initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: -4 }}
        whileInView={reduce ? undefined : { opacity: 1, scale: 1, rotate: -3 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.35 }}
        className="absolute -right-3 -top-3 whitespace-nowrap rounded-full rounded-bl-sm bg-bone px-2.5 py-1 text-[0.7rem] font-semibold text-ink shadow-lg"
      >
        Hi, I&apos;m Mini Siyam
      </motion.p>
    </div>
  );
}
