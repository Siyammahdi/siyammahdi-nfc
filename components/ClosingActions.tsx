"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { contact, profile, siteUrl } from "@/content/profile";
import { copyText, haptic, toast } from "@/lib/feedback";
import { Check, Copy, Share, WhatsApp } from "./icons";
import { LiquidButton } from "./LiquidButton";

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="pill flex items-center gap-2 rounded-full p-1.5 pl-5">
      <a
        href={`mailto:${contact.email}`}
        className="min-w-0 flex-1 truncate text-[1.0625rem] tracking-[-0.01em] text-bone underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-signal sm:text-lg"
      >
        {contact.email}
      </a>
      <LiquidButton
        variant="ghost"
        size="icon"
        aria-label="Copy email address"
        onClick={async () => {
          haptic();
          if (await copyText(contact.email)) {
            setCopied(true);
            toast("Email copied");
            window.setTimeout(() => setCopied(false), 1800);
          }
        }}
        className={copied ? "text-signal" : "text-bone/80"}
      >
        <span className="relative inline-flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={copied ? "y" : "n"}
              initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 26 }}
              className="inline-flex"
            >
              {copied ? <Check size={18} strokeWidth={2.2} /> : <Copy size={17} />}
            </motion.span>
          </AnimatePresence>
        </span>
      </LiquidButton>
    </div>
  );
}

export function ClosingButtons() {
  const share = async () => {
    haptic();
    const data = {
      title: `${profile.name}, ${profile.role}`,
      text: profile.summary,
      url: siteUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* dismissed */
      }
      return;
    }
    if (await copyText(siteUrl)) toast("Link copied");
  };

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <LiquidButton
        href={contact.whatsapp}
        variant="primary"
        size="lg"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => haptic()}
        className="w-full"
      >
        <WhatsApp size={18} />
        <span>Message me</span>
      </LiquidButton>
      <LiquidButton
        variant="secondary"
        size="lg"
        onClick={share}
        className="w-full"
      >
        <Share size={18} />
        <span>Share card</span>
      </LiquidButton>
    </div>
  );
}
