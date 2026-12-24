"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { contact } from "@/content/profile";
import { haptic, toast } from "@/lib/feedback";
import {
  ArrowUpRight,
  Check,
  FileText,
  GitHub,
  LinkedIn,
  Mail,
  Phone,
  UserPlus,
  WhatsApp,
} from "./icons";
import { LiquidButton } from "./LiquidButton";

export function SaveContactButton({ compact = false }: { compact?: boolean }) {
  const [saved, setSaved] = useState(false);

  return (
    <LiquidButton
      href="/contact.vcf"
      variant="primary"
      size={compact ? "md" : "lg"}
      onClick={() => {
        haptic(12);
        setSaved(true);
        toast("Contact card opened");
        window.setTimeout(() => setSaved(false), 2600);
      }}
      className={compact ? "min-h-11 flex-1" : "w-full"}
    >
      <span className="relative inline-flex items-center overflow-hidden py-0.5">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={saved ? "saved" : "idle"}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="inline-flex items-center gap-2"
          >
            {saved ? <Check size={18} strokeWidth={2} /> : <UserPlus size={18} />}
            <span>{saved ? "Opening contacts" : "Save my contact"}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </LiquidButton>
  );
}

function ContactPill({
  href,
  label,
  icon,
  external,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  external?: boolean;
}) {
  return (
    <LiquidButton
      href={href}
      variant="secondary"
      size="md"
      onClick={() => haptic()}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="w-full gap-1.5 px-2 text-[0.8125rem] sm:gap-2 sm:text-[0.875rem]"
    >
      {icon}
      <span>{label}</span>
    </LiquidButton>
  );
}

export function PrimaryActions() {
  return (
    <div id="primary-actions" className="space-y-2.5">
      <SaveContactButton />
      <div className="grid grid-cols-3 gap-2">
        <ContactPill href={contact.whatsapp} label="WhatsApp" icon={<WhatsApp size={15} />} external />
        <ContactPill href={`tel:${contact.phone}`} label="Call" icon={<Phone size={15} />} />
        <ContactPill href={`mailto:${contact.email}`} label="Email" icon={<Mail size={15} />} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1 pt-1.5">
        <SocialLink href={contact.github} icon={<GitHub size={15} />} label="GitHub" />
        <SocialLink href={contact.linkedin} icon={<LinkedIn size={15} />} label="LinkedIn" />
        <SocialLink href={contact.resume} icon={<FileText size={15} />} label="Résumé" />
      </div>
    </div>
  );
}

function SocialLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <LiquidButton
      href={href}
      variant="ghost"
      size="sm"
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => haptic()}
    >
      {icon}
      <span>{label}</span>
      <ArrowUpRight size={13} className="opacity-70" />
    </LiquidButton>
  );
}
