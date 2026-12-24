"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { contact } from "@/content/profile";
import { haptic } from "@/lib/feedback";
import { SaveContactButton } from "./Actions";
import { Mail, WhatsApp } from "./icons";
import { LiquidButton } from "./LiquidButton";

/** Mobile-only: keeps the two things a visitor came for one thumb away. */
export function StickyDock() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const actions = document.getElementById("primary-actions");
    const closing = document.getElementById("closing");
    if (!actions) return;

    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      const actionsGone = seen.get(actions) === false && actions.getBoundingClientRect().top < 0;
      setShow(actionsGone && !(closing && seen.get(closing)));
    });
    io.observe(actions);
    if (closing) io.observe(closing);
    return () => io.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 110, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 110, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="pill mx-auto flex max-w-md items-center gap-1.5 rounded-full bg-ink-2/75 p-1.5 shadow-[0_20px_50px_-10px_rgb(0_0_0/0.8)] backdrop-blur-xl">
            <SaveContactButton compact />
            <DockIcon href={contact.whatsapp} label="WhatsApp" external>
              <WhatsApp size={19} />
            </DockIcon>
            <DockIcon href={`mailto:${contact.email}`} label="Email">
              <Mail size={19} />
            </DockIcon>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DockIcon({
  href,
  label,
  external,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <LiquidButton
      href={href}
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={() => haptic()}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="size-11 text-bone/85"
    >
      {children}
    </LiquidButton>
  );
}
