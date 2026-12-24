"use client";

import { motion, useReducedMotion } from "motion/react";
import { LiquidButton } from "./LiquidButton";
import { TechIcon } from "./techIcons";

const easeExpo = [0.16, 1, 0.3, 1] as const;

/**
 * Vintage edge-faded horizontal marquee of technology pills.
 * Each pill reuses LiquidButton so hover/press matches the portfolio's water-drop pills,
 * and staggers gracefully into the track whenever the active project changes.
 */
export function TechMarquee({
  stack,
  label,
  animateIn = false,
  direction = 1,
  compact = false,
}: {
  stack: readonly string[];
  label: string;
  animateIn?: boolean;
  direction?: number;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <ul aria-label={label} className={`flex flex-wrap items-center py-1 ${compact ? "gap-1.5" : "gap-2"}`}>
        {stack.map((tech) => (
          <li key={tech}>
            <LiquidButton
              variant="secondary"
              size="sm"
              tabIndex={-1}
              className={compact ? "min-h-7 gap-1.5 px-2.5 py-1 text-[0.7rem]" : undefined}
            >
              <TechIcon name={tech} size={compact ? 12 : 14} />
              <span>{tech}</span>
            </LiquidButton>
          </li>
        ))}
      </ul>
    );
  }

  // Ensure even short 4-item stacks comfortably span wide desktop viewports.
  const repeated = stack.length < 6 ? [...stack, ...stack] : stack;
  const duration = `${Math.max(compact ? 16 : 18, repeated.length * (compact ? 4 : 3.6))}s`;

  return (
    <motion.div
      aria-label={label}
      initial={animateIn ? { opacity: 0, x: direction * 18 } : false}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: direction * -18 }}
      transition={{ duration: 0.34, ease: easeExpo }}
      className={`group/marquee relative min-w-0 flex-1 overflow-x-clip ${
        compact
          ? "py-2 [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]"
          : "py-3 [mask-image:linear-gradient(to_right,transparent_0%,black_13%,black_87%,transparent_100%)]"
      }`}
    >
      {/* Subtle vintage warm-ink edge vignettes */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 bg-[linear-gradient(to_right,var(--color-ink)_10%,rgb(20_18_15/0.55)_52%,transparent_100%)] ${
          compact ? "w-7" : "w-10"
        }`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 bg-[linear-gradient(to_left,var(--color-ink)_10%,rgb(20_18_15/0.55)_52%,transparent_100%)] ${
          compact ? "w-7" : "w-10"
        }`}
      />

      <div
        className="marquee-track flex w-max items-center group-hover/marquee:[animation-play-state:paused]"
        style={{ ["--marquee-dur" as string]: duration }}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className={`flex shrink-0 items-center ${compact ? "gap-2 pr-2" : "gap-2.5 pr-2.5"}`}
          >
            {repeated.map((tech, idx) => (
              <motion.li
                key={`${copy}-${idx}-${tech}`}
                className="shrink-0"
                initial={
                  animateIn
                    ? { opacity: 0, y: direction * 12, scale: 0.92 }
                    : false
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(0.28, 0.08 + idx * 0.032),
                  ease: easeExpo,
                }}
              >
                <LiquidButton
                  variant="secondary"
                  size="sm"
                  tabIndex={copy === 0 && idx < stack.length ? 0 : -1}
                  className={
                    compact
                      ? "min-h-7 gap-1.5 px-2.5 py-1 text-[0.7rem]"
                      : "min-h-8 gap-1.5 px-3 py-1.5 text-[0.75rem]"
                  }
                >
                  <TechIcon name={tech} size={compact ? 12 : 13} />
                  <span>{tech}</span>
                </LiquidButton>
              </motion.li>
            ))}
          </ul>
        ))}
      </div>
    </motion.div>
  );
}
