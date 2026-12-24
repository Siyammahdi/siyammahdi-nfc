import type { ReactNode } from "react";
import { PrimaryActions } from "@/components/Actions";
import { FooterIdentityCard } from "@/components/FooterIdentityCard";
import { ArrowRight, ArrowUp, LayoutGrid, LinkedIn, Mail } from "@/components/icons";
import { IdentityCard } from "@/components/IdentityCard";
import { LiquidButton } from "@/components/LiquidButton";
import { MiniSiyamAvatar } from "@/components/MiniSiyamAvatar";
import { MiniSiyamChat } from "@/components/MiniSiyamChat";
import { QrCode } from "@/components/QrCode";
import { Reveal } from "@/components/Reveal";
import { Grainient } from "@/components/Grainient";
import { StickyDock } from "@/components/StickyDock";
import { Toaster } from "@/components/Toaster";
import { Voices } from "@/components/Voices";
import { WhatYouGetTakeover } from "@/components/WhatYouGetTakeover";
import { WorkGallery } from "@/components/WorkGallery";
import { WorkLifeTransition } from "@/components/WorkLifeTransition";
import { contact, facts, profile, siteUrl } from "@/content/profile";

export default function Home() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    worksFor: { "@type": "Organization", name: profile.company },
    address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: profile.country },
    email: `mailto:${contact.email}`,
    url: siteUrl,
    sameAs: [contact.github, contact.linkedin],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />

      <div id="top" className="mx-auto max-w-[78rem] overflow-x-clip px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-16 xl:gap-28">
        <aside className="flex flex-col pt-[max(1.25rem,env(safe-area-inset-top))] lg:h-dvh lg:justify-center lg:py-10 [@media(min-width:1024px)_and_(min-height:760px)]:sticky [@media(min-width:1024px)_and_(min-height:760px)]:top-0">
          <header data-sidebar-chrome className="fade-up flex items-center justify-between text-[0.8125rem] transition-opacity duration-300">
            <span className="flex items-center gap-2 text-bone/85">
              <span className="live-dot size-1.5 rounded-full bg-signal" />
              {profile.availability}
            </span>
            <span className="label flex items-center gap-1.5">
              {profile.city}
            </span>
          </header>

          <div className="mt-6 sm:mt-10">
            <IdentityCard qr={<QrCode value={siteUrl} label={`QR code linking to ${siteUrl}`} />} />
          </div>

          <h1 className="sr-only">
            {profile.name}, {profile.role} in {profile.city}
          </h1>
          <p
            data-sidebar-chrome
            className="fade-up mt-5 text-balance text-center text-[1.0625rem] leading-[1.5] text-mute transition-opacity duration-300"
            style={{ animationDelay: "700ms" }}
          >
            I build software that still works in the second month, not just on demo day.
          </p>

          <div data-sidebar-chrome className="fade-up mt-7 transition-opacity duration-300" style={{ animationDelay: "850ms" }}>
            <PrimaryActions />
          </div>
        </aside>

        <main className="pb-20 pt-20 lg:pb-16 lg:pt-24">
          <Section label="About" id="about" immediate>
            <p
              className="hero-copy-in text-[1.625rem] leading-[1.28] tracking-[-0.025em] text-bone/45 sm:text-[2.125rem]"
              style={{ animationDelay: "0ms" }}
            >
              <span className="text-bone">Anyone can make software look finished.</span>{" "}
              The real test begins when people start depending on it. I build for that from day one.{" "}
              <span className="text-bone">
                Tools change fast in this AI era, but{" "}
                <span className="font-serif italic tracking-[-0.01em] text-signal">
                  I can adapt to any stack even faster.
                </span>
              </span>
            </p>
            <div className="panel-rise" style={{ animationDelay: "90ms" }}>
              <dl className="mt-10 grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-[linear-gradient(180deg,rgb(236_232_223/0.04)_0%,rgb(236_232_223/0.015)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {facts.map((f, i) => (
                  <div
                    key={f.label}
                    className="hero-copy-in group/fact flex flex-col justify-between px-5 py-5 transition-colors duration-200 hover:bg-white/[0.025] sm:p-6"
                    style={{ animationDelay: `${120 + i * 65}ms` }}
                  >
                    <dt className="flex items-center gap-2 text-[0.75rem] font-medium uppercase tracking-[0.12em] text-mute">
                      {i === 0 && <span aria-hidden className="live-dot size-1.5 rounded-full bg-signal" />}
                      <span>{f.label}</span>
                    </dt>
                    <dd className="mt-3 sm:mt-5">
                      <span className="block text-[1.125rem] font-semibold leading-snug tracking-[-0.025em] text-bone sm:text-[1.1875rem]">
                        {f.value}
                      </span>
                      <span className="mt-1 block text-[0.8125rem] leading-snug text-mute">
                        {f.detail}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Section>

          <section id="work" aria-labelledby="work-title" className="mt-20 scroll-mt-10 sm:mt-24">
            <div className="mb-2 sm:mb-4">
              <div className="mb-6 flex items-center gap-3">
                <span className="hero-copy-in label text-bone/80" style={{ animationDelay: "180ms" }}>
                  Work
                </span>
                <span className="line-draw h-px flex-1 bg-line" style={{ animationDelay: "210ms" }} />
              </div>
              <h2
                id="work-title"
                className="hero-copy-in max-w-[18ch] text-[2rem] font-semibold leading-[1.04] tracking-[-0.04em] text-bone sm:text-[2.5rem]"
                style={{ animationDelay: "220ms" }}
              >
                Projects{" "}
                <span className="font-serif font-normal italic tracking-[-0.015em] text-signal">
                  I&apos;ve Delivered.
                </span>
              </h2>
            </div>
            <WorkGallery />
            <Reveal className="mt-6 motion-reduce:!transform-none motion-reduce:!opacity-100">
              <div className="flex flex-col gap-5 rounded-2xl border border-line bg-[linear-gradient(180deg,rgb(236_232_223/0.04)_0%,rgb(236_232_223/0.015)_100%)] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <p className="text-[1.0625rem] font-semibold leading-snug tracking-[-0.025em] text-bone">
                    Want the full archive?
                  </p>
                  <p className="mt-1 text-[0.8125rem] leading-snug text-mute">
                    Browse every product, business system, and experiment.
                  </p>
                </div>
                <LiquidButton href="/works" variant="primary" size="lg" className="shrink-0">
                  <LayoutGrid size={16} />
                  <span>View all works</span>
                  <ArrowRight size={16} />
                </LiquidButton>
              </div>
            </Reveal>
          </section>
        </main>
      </div>

      <WhatYouGetTakeover />

      <WorkLifeTransition />

      {/* Curtain-reveal wrapper: light #voices sits above (rounded bottom edge) and lifts off the sticky dark Hero-mirrored footer */}
      <div className="relative bg-ink">
        <div className="surface-light relative z-20 overflow-hidden rounded-b-[2.5rem] bg-[#f9f8f5] sm:rounded-b-[3.5rem]">
          {/* Full-bleed flowing grainy gradient band behind client voices */}
          <section
            id="voices"
            aria-labelledby="voices-title"
            className="relative w-full scroll-mt-10 overflow-hidden py-24 sm:py-32"
          >
            <Grainient className="z-0" />
            <div className="relative z-10">
              <Reveal>
                <div className="mx-auto mb-12 max-w-[34rem] px-5 text-center sm:px-8">
                  <p className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-signal">
                    Voices
                  </p>
                  <h2
                    id="voices-title"
                    className="mt-2.5 text-[2.25rem] font-semibold leading-[1.02] tracking-[-0.045em] text-[#11100f] sm:text-[3rem]"
                  >
                    What clients{" "}
                    <span className="font-serif font-normal italic text-signal">
                      say.
                    </span>
                  </h2>
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <Voices />
              </Reveal>
            </div>
          </section>
        </div>

        {/* Sticky dark Hero-mirrored footer: balanced left Hero card + modern Mini Siyam console */}
        <footer
          id="closing"
          className="relative z-10 scroll-mt-10 bg-ink text-bone lg:sticky lg:bottom-0"
        >
          <div className="mx-auto max-w-[78rem] px-5 pb-10 pt-14 sm:px-8 lg:grid lg:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pb-10 lg:pt-12 xl:gap-24">
            {/* Left column — compact, balanced Hero card (auto-flips to QR) + Mini Siyam intro + direct contact */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between text-[0.8125rem]">
                <span className="flex items-center gap-2 text-bone/85">
                  <span className="live-dot size-1.5 rounded-full bg-signal" />
                  {profile.availability}
                </span>
                <span className="label">{profile.city}</span>
              </div>

              <div className="mt-3">
                <FooterIdentityCard
                  qr={<QrCode value={siteUrl} label={`QR code linking to ${siteUrl}`} />}
                />
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <div className="flex items-end gap-4">
                  <MiniSiyamAvatar />
                  <h2 className="pb-2 text-[2rem] font-semibold leading-[1.0] tracking-[-0.045em] text-bone sm:text-[2.3rem]">
                    Talk to{" "}
                    <span className="font-serif font-normal italic tracking-[-0.02em] text-signal">
                      Mini Siyam
                    </span>
                  </h2>
                </div>
                <p className="mt-2.5 max-w-[36ch] text-[0.9rem] leading-[1.55] text-mute">
                  The real Siyam is probably shipping something. Mini Siyam will take your note and make sure he sees it.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <LiquidButton href={`mailto:${contact.email}`} variant="secondary" size="sm">
                    <Mail size={15} />
                    <span>{contact.email}</span>
                  </LiquidButton>
                  <LiquidButton
                    href={contact.linkedin}
                    variant="ghost"
                    size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkedIn size={15} />
                    <span>LinkedIn</span>
                  </LiquidButton>
                </div>
              </div>
            </div>

            {/* Right column — modern dark Mini Siyam chat console */}
            <div className="mt-10 lg:mt-0">
              <MiniSiyamChat />
            </div>
          </div>

          <div className="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 text-[0.8125rem] text-dim sm:px-8">
            <span>© {profile.name}</span>
            <div className="flex items-center gap-1">
              <LiquidButton href="/works" variant="ghost" size="sm">
                <span>All work</span>
                <ArrowRight size={14} />
              </LiquidButton>
              <LiquidButton href="#top" variant="ghost" size="sm">
                <span>Back to top</span>
                <ArrowUp size={14} />
              </LiquidButton>
            </div>
          </div>
        </footer>
      </div>

      <StickyDock />
      <Toaster />
    </>
  );
}

function Section({
  id,
  label,
  title,
  immediate = false,
  children,
}: {
  id: string;
  label: string;
  title?: string;
  immediate?: boolean;
  children: ReactNode;
}) {
  const header = (
    <>
      <div className="mb-8 flex items-center gap-3">
        <span
          className={`label text-bone/80 ${immediate ? "hero-copy-in" : ""}`}
          style={immediate ? { animationDelay: "0ms" } : undefined}
        >
          {label}
        </span>
        <span
          className={`h-px flex-1 bg-line ${immediate ? "line-draw" : ""}`}
          style={immediate ? { animationDelay: "40ms" } : undefined}
        />
      </div>
      {title && (
        <h2 className="mb-10 max-w-[22ch] text-[1.875rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[2.5rem]">
          {title}
        </h2>
      )}
    </>
  );

  return (
    <section id={id} className="mt-24 scroll-mt-10 first:mt-0 sm:mt-32">
      {immediate ? (
        header
      ) : (
        <Reveal>{header}</Reveal>
      )}
      {children}
    </section>
  );
}
