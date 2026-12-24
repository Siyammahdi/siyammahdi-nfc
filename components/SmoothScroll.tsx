"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Full-site Lenis smooth scrolling.
 * - Respects prefers-reduced-motion.
 * - Keeps native touch scrolling on mobile for crisp feel.
 * - Automatically pauses while a modal locks documentElement overflow (e.g. WorkSheet).
 * - Smooth-scrolls same-page anchor links like #top.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Pause Lenis while a dialog/sheet locks the page scroll.
    const root = document.documentElement;
    const syncOverflow = () => {
      if (root.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    };
    const mo = new MutationObserver(syncOverflow);
    mo.observe(root, { attributes: true, attributeFilter: ["style"] });

    // Smooth-scroll in-page anchor links (e.g. Back to top).
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.15 });
    };
    document.addEventListener("click", onClick);

    return () => {
      window.cancelAnimationFrame(rafId);
      mo.disconnect();
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
