"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  GitHub,
  Mail,
} from "@/components/icons";
import { LiquidButton } from "@/components/LiquidButton";
import { TechIcon } from "@/components/techIcons";
import type {
  CaseStudy,
  FlowStep,
  HardDecision,
  ProofMetric,
} from "@/content/caseStudies";
import { contact } from "@/content/profile";

const easeExpo = [0.16, 1, 0.3, 1] as const;

type NavSection = { id: string; label: string };

export function ProjectFileView({
  study,
  next,
}: {
  study: CaseStudy;
  next: CaseStudy;
}) {
  const reduce = useReducedMotion();
  const articleRef = useRef<HTMLElement>(null);
  const heroFrameRef = useRef<HTMLDivElement>(null);

  const sections = useMemo<NavSection[]>(() => {
    const list: NavSection[] = [{ id: "overview", label: "Overview" }];
    if (study.proof?.length) list.push({ id: "proof", label: "At a glance" });
    list.push({ id: "problem", label: "The problem" });
    list.push({ id: "built", label: "What I built" });
    list.push({ id: "hard-part", label: "The hard part" });
    if (study.flow?.length) list.push({ id: "flow", label: "System flow" });
    list.push({ id: "result", label: "Result" });
    return list;
  }, [study.proof, study.flow]);

  const [activeId, setActiveId] = useState(sections[0]?.id ?? "overview");

  // Overall dossier scroll progress for the sticky left rail (desktop only)
  const { scrollYProgress: pageProgress } = useScroll({
    target: articleRef,
    offset: ["start start", "end end"],
  });
  const smoothRail = useSpring(pageProgress, {
    stiffness: 160,
    damping: 30,
    mass: 0.25,
  });

  // Deterministic scroll-position section tracker (no stale IntersectionObserver edges)
  useEffect(() => {
    const ids = sections.map((s) => s.id);
    let raf = 0;

    const update = () => {
      raf = 0;
      const targetY = window.innerHeight * 0.32;
      let bestId = ids[0] ?? "overview";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= targetY) {
          bestId = id;
        }
      }
      setActiveId(bestId);
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  // Subtle hero browser-frame mouse tilt + scroll parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 150, damping: 20, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 150, damping: 20, mass: 0.5 });
  const rotateY = useTransform(sx, [-1, 1], [-4.5, 4.5]);
  const rotateX = useTransform(sy, [-1, 1], [3.5, -3.5]);
  const glareX = useTransform(sx, [-1, 1], [15, 85]);
  const glareY = useTransform(sy, [-1, 1], [10, 90]);
  const frameGlare = useMotionTemplate`radial-gradient(60% 50% at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.14), transparent 65%)`;

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroFrameRef,
    offset: ["start end", "end start"],
  });
  const heroParallaxY = useTransform(heroScroll, [0, 1], reduce ? [0, 0] : [18, -22]);

  const onHeroMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = heroFrameRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const onHeroLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const { work } = study;
  const host = work.liveUrl ? work.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : null;

  return (
    <div className="min-h-dvh bg-ink text-bone">
      <div className="mx-auto max-w-[82rem] px-3 pb-16 pt-4 sm:px-6 sm:pb-24 sm:pt-7">
        {/* Top bar sitting just above the file tab */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
          <LiquidButton
            href="/works"
            variant="ghost"
            size="sm"
            className="-ml-2 text-mute"
          >
            <ArrowLeft size={14} />
            <span>Back to works</span>
          </LiquidButton>

          <div className="flex items-center gap-2">
            {work.liveUrl && (
              <LiquidButton
                href={work.liveUrl}
                variant="secondary"
                size="sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Live site</span>
                <ArrowUpRight size={14} />
              </LiquidButton>
            )}
            {work.codeUrl && (
              <LiquidButton
                href={work.codeUrl}
                variant="ghost"
                size="sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitHub size={14} />
                <span>Code</span>
              </LiquidButton>
            )}
          </div>
        </div>

        {/* File-opening main dark carbon dossier */}
        <motion.article
          ref={articleRef}
          initial={reduce ? false : { opacity: 0, y: 26, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 210, damping: 26, mass: 0.85 }}
          className="relative"
        >
          {/* Raised dark folder tab — no numbering */}
          <div className="relative z-10 flex items-end pl-4 sm:pl-10">
            <div className="inline-flex items-center gap-2 rounded-t-xl border border-b-0 border-line-strong bg-[#151513] px-4 py-2 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-mute">
              <span aria-hidden className="size-1.5 rounded-full bg-signal" />
              <span>Work file</span>
            </div>
          </div>

          {/* Carbon file sheet body matching Hero IdentityCard material */}
          <div className="paper-grain relative rounded-[1.5rem] rounded-tl-none border border-line-strong bg-[linear-gradient(160deg,#1a1917_0%,#131311_44%,#0f0f0d_100%)] px-5 pb-14 pt-8 shadow-[0_38px_90px_-34px_rgb(0_0_0/0.85),inset_0_1px_0_rgb(255_255_255/0.09)] sm:rounded-[2rem] sm:rounded-tl-none sm:px-10 sm:pb-20 sm:pt-12 lg:px-14">
            <div
              aria-hidden
              className="pointer-events-none absolute right-0 top-0 h-56 w-80 rounded-tr-[2rem] bg-[radial-gradient(ellipse_at_85%_12%,rgb(255_90_31/0.14),transparent_68%)]"
            />

            <div className="relative z-10 lg:grid lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[13.5rem_minmax(0,1fr)] xl:gap-16">
              {/* Sticky left section index with live progress rail (desktop only) */}
              <aside className="hidden lg:block">
                <nav
                  aria-label="Case study sections"
                  className="sticky top-12 pt-1"
                >
                  <p className="mb-4 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-dim">
                    Inside this file
                  </p>
                  <div className="relative pl-4">
                    <div
                      aria-hidden
                      className="absolute bottom-1 left-0 top-1 w-[2px] rounded-full bg-white/[0.08]"
                    >
                      <motion.div
                        className="h-full w-full origin-top rounded-full bg-signal shadow-[0_0_10px_rgb(255_90_31/0.6)]"
                        style={{ scaleY: smoothRail }}
                      />
                    </div>
                    <ul className="space-y-2.5">
                      {sections.map((section) => {
                        const active = activeId === section.id;
                        return (
                          <li key={section.id}>
                            <a
                              href={`#${section.id}`}
                              className={`block text-[0.8125rem] leading-snug transition-colors ${
                                active
                                  ? "font-semibold text-bone"
                                  : "text-mute hover:text-bone"
                              }`}
                            >
                              {section.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-10 border-t border-line pt-5 text-[0.75rem] text-mute">
                    <p className="font-medium text-bone">{work.kind}</p>
                    {work.client && <p className="mt-0.5">{work.client}</p>}
                    <p className="mt-0.5 text-dim">{work.timeline}</p>
                  </div>
                </nav>
              </aside>

              {/* Main dossier column */}
              <div className="min-w-0">
                {/* 1. FILE COVER HERO — clean Geist title + editorial Instrument Serif lead */}
                <header id="overview" className="scroll-mt-10">
                  <div className="flex flex-wrap items-center gap-2 text-[0.75rem] font-medium text-mute">
                    <span>{work.kind}</span>
                    {work.client && (
                      <>
                        <span aria-hidden className="text-bone/25">·</span>
                        <span>{work.client}</span>
                      </>
                    )}
                  </div>

                  <h1 className="mt-4 max-w-[18ch] text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.048em] text-bone sm:text-[3.5rem] lg:text-[4rem]">
                    {work.name}
                    <span className="text-signal">.</span>
                  </h1>

                  <p className="mt-5 max-w-[40ch] font-serif text-[1.45rem] italic leading-[1.32] tracking-[-0.005em] text-bone/78 sm:text-[1.78rem]">
                    {work.teaser}
                  </p>

                  {/* Meta ledger */}
                  <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-5 sm:grid-cols-3">
                    <div>
                      <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dim">
                        Role
                      </dt>
                      <dd className="mt-1 text-[0.875rem] font-medium text-bone">
                        {study.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dim">
                        Timeline
                      </dt>
                      <dd className="mt-1 text-[0.875rem] font-medium text-bone">
                        {work.timeline}
                      </dd>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dim">
                        Link
                      </dt>
                      <dd className="mt-1 text-[0.875rem] font-medium text-bone">
                        {work.liveUrl ? (
                          <a
                            href={work.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-signal underline decoration-signal/40 underline-offset-4 transition hover:decoration-signal"
                          >
                            <span className="truncate">{host}</span>
                            <ArrowUpRight size={13} className="shrink-0" />
                          </a>
                        ) : (
                          <span className="text-mute">Private deployment</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {/* Tactile dark tech stack pills */}
                  <ul
                    aria-label={`${work.name} tech stack`}
                    className="mt-5 flex flex-wrap gap-2"
                  >
                    {work.stack.map((tech) => (
                      <li
                        key={tech}
                        className="pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-bone/90"
                      >
                        <TechIcon name={tech} size={13} />
                        <span>{tech}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Hero screenshot inside dark browser frame */}
                  <div
                    ref={heroFrameRef}
                    onPointerMove={onHeroMove}
                    onPointerLeave={onHeroLeave}
                    className="mt-10 [perspective:1400px]"
                  >
                    <motion.div
                      style={{
                        y: heroParallaxY,
                        rotateX: reduce ? 0 : rotateX,
                        rotateY: reduce ? 0 : rotateY,
                        transformStyle: "preserve-3d",
                      }}
                      className="overflow-hidden rounded-[1.15rem] border border-line-strong bg-[#0c0c0b] shadow-[0_32px_70px_-28px_rgb(0_0_0/0.85),inset_0_1px_0_rgb(255_255_255/0.09)]"
                    >
                      <div className="flex items-center gap-3 border-b border-line bg-[#181715] px-4 py-2.5">
                        <div aria-hidden className="flex items-center gap-1.5">
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                          <span className="size-2.5 rounded-full bg-white/15" />
                        </div>
                        <div className="min-w-0 flex-1 rounded-md bg-black/40 px-3 py-1 text-center text-[0.6875rem] text-mute ring-1 ring-white/[0.06]">
                          <span className="block truncate">
                            {host ?? `${work.name.toLowerCase().replace(/\s+/g, "-")}.internal`}
                          </span>
                        </div>
                        <span className="w-10" aria-hidden />
                      </div>

                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-2">
                        <Image
                          src={work.cover.src}
                          alt={`${work.name}: ${work.cover.label}`}
                          fill
                          preload
                          sizes="(min-width: 1280px) 840px, (min-width: 1024px) 66vw, calc(100vw - 64px)"
                          className="object-cover"
                        />
                        {!reduce && (
                          <motion.div
                            aria-hidden
                            className="pointer-events-none absolute inset-0"
                            style={{ background: frameGlare }}
                          />
                        )}
                      </div>
                    </motion.div>
                  </div>
                </header>

                {/* 2. PROOF STRIP (only real numbers, count-up once) */}
                {study.proof && study.proof.length > 0 && (
                  <section id="proof" aria-label="Key project numbers" className="mt-16 scroll-mt-10 sm:mt-20">
                    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-[linear-gradient(180deg,rgb(236_232_223/0.04)_0%,rgb(236_232_223/0.015)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                      {study.proof.map((metric) => (
                        <ProofCell key={metric.label} metric={metric} />
                      ))}
                    </div>
                  </section>
                )}

                {/* 3. THE PROBLEM — creative friction cards + intentional serif accent on "breaking" */}
                <section id="problem" aria-labelledby="problem-heading" className="mt-16 scroll-mt-10 sm:mt-24">
                  <Kicker label="The problem" />
                  <h2
                    id="problem-heading"
                    className="mt-2.5 max-w-[20ch] text-[1.95rem] font-semibold leading-[1.06] tracking-[-0.04em] text-bone sm:text-[2.45rem]"
                  >
                    What was{" "}
                    <span className="font-serif font-normal italic tracking-[-0.01em] text-signal">
                      breaking
                    </span>{" "}
                    at scale
                  </h2>

                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {study.problems.map((pain, idx) => (
                      <motion.div
                        key={pain.title}
                        initial={reduce ? false : { opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        whileHover={reduce ? undefined : { y: -4 }}
                        transition={{
                          delay: reduce ? 0 : idx * 0.08,
                          duration: 0.42,
                          ease: easeExpo,
                        }}
                        className="group/pain relative flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-[linear-gradient(155deg,#1d1b18_0%,#131210_100%)] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_18px_36px_-24px_rgb(0_0_0/0.75)] transition-colors duration-300 hover:border-signal/45 sm:p-6"
                      >
                        {/* Subtle architectural dot backdrop */}
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:radial-gradient(rgb(236_232_223)_0.9px,transparent_0.9px)] [background-size:14px_14px]"
                        />
                        {/* Hover top edge glow line */}
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[linear-gradient(90deg,var(--color-signal),transparent)] transition-transform duration-500 ease-out-expo group-hover/pain:scale-x-100"
                        />
                        {/* Corner fold notch accent */}
                        <span
                          aria-hidden
                          className="pointer-events-none absolute right-0 top-0 size-10 bg-[linear-gradient(225deg,rgb(255_90_31/0.16)_0%,transparent_58%)] opacity-60 transition-opacity duration-300 group-hover/pain:opacity-100"
                        />

                        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-signal/30 bg-signal/[0.08] text-signal transition-transform duration-300 ease-out-expo group-hover/pain:scale-105">
                          <PainIcon index={idx} />
                        </div>

                        <h3 className="relative mt-5 text-[1.025rem] font-semibold leading-snug tracking-[-0.02em] text-bone">
                          {pain.title}
                        </h3>
                        <p className="relative mt-2.5 text-[0.875rem] leading-[1.6] text-mute">
                          {pain.body}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* 4. WHAT I BUILT — pure crisp Geist heading for calm restraint */}
                <section id="built" aria-labelledby="built-heading" className="mt-16 scroll-mt-10 sm:mt-24">
                  <Kicker label="What I built" />
                  <h2
                    id="built-heading"
                    className="mt-2.5 max-w-[20ch] text-[1.95rem] font-semibold leading-[1.06] tracking-[-0.04em] text-bone sm:text-[2.45rem]"
                  >
                    Shaped around each role.
                  </h2>

                  <div className="mt-10 space-y-12">
                    {study.roleGroups.map((group, idx) => (
                      <motion.div
                        key={group.role}
                        initial={reduce ? false : { opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5, ease: easeExpo }}
                        className="grid grid-cols-1 gap-6 border-t border-line pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:items-center md:gap-10"
                      >
                        <div className={idx % 2 === 1 ? "md:order-2" : undefined}>
                          <span className="pill inline-flex items-center rounded-full px-3 py-1 text-[0.75rem] font-medium text-bone/90">
                            {group.role}
                          </span>
                          <p className="mt-3 text-[1.0625rem] font-medium leading-[1.45] tracking-[-0.015em] text-bone">
                            {group.summary}
                          </p>
                          <ul className="mt-4 space-y-2 text-[0.875rem] text-mute">
                            {group.features.map((feature) => (
                              <li key={feature} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden
                                  className="mt-2 size-1.5 shrink-0 rounded-full bg-signal"
                                />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <figure
                          className={`overflow-hidden rounded-2xl border border-line-strong bg-ink-2 shadow-[0_24px_50px_-26px_rgb(0_0_0/0.8)] ${
                            idx % 2 === 1 ? "md:order-1" : ""
                          }`}
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <Image
                              src={group.shot.src}
                              alt={`${work.name}: ${group.shot.label}`}
                              fill
                              sizes="(min-width: 1280px) 520px, (min-width: 768px) 48vw, calc(100vw - 64px)"
                              className="object-cover transition-transform duration-700 ease-out-expo hover:scale-[1.025]"
                            />
                          </div>
                          <figcaption className="border-t border-line bg-[#161513] px-4 py-2 text-[0.75rem] text-mute">
                            {group.shot.label}
                          </figcaption>
                        </figure>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* 5. THE HARD PART — intentional serif emphasis strictly on "hard" */}
                <section id="hard-part" aria-labelledby="hard-part-heading" className="mt-16 scroll-mt-10 sm:mt-24">
                  <Kicker label="The hard part" />
                  <h2
                    id="hard-part-heading"
                    className="mt-2.5 max-w-[20ch] text-[1.95rem] font-semibold leading-[1.06] tracking-[-0.04em] text-bone sm:text-[2.45rem]"
                  >
                    The{" "}
                    <span className="font-serif font-normal italic tracking-[-0.01em] text-signal">
                      hard
                    </span>{" "}
                    engineering calls
                  </h2>
                  <HardPartStack decisions={study.hardParts} />
                </section>

                {/* 6. SYSTEM FLOW — pure Geist heading + n8n-style interactive node canvas */}
                {study.flow && study.flow.length > 0 && (
                  <section id="flow" aria-labelledby="flow-heading" className="mt-16 scroll-mt-10 sm:mt-24">
                    <Kicker label="System flow" />
                    <h2
                      id="flow-heading"
                      className="mt-2.5 max-w-[20ch] text-[1.95rem] font-semibold leading-[1.06] tracking-[-0.04em] text-bone sm:text-[2.45rem]"
                    >
                      Under the hood.
                    </h2>
                    <N8nFlowCanvas steps={study.flow} />
                  </section>
                )}

                {/* 7. RESULT — pure clean Geist + italic serif keyword (no Live / In Use stamp) */}
                <section id="result" aria-labelledby="result-heading" className="mt-16 scroll-mt-10 sm:mt-24">
                  <Kicker label="Result" />
                  <h2
                    id="result-heading"
                    className="mt-2.5 max-w-[20ch] text-[1.95rem] font-semibold leading-[1.06] tracking-[-0.04em] text-bone sm:text-[2.45rem]"
                  >
                    Built to{" "}
                    <span className="font-serif font-normal italic tracking-[-0.01em] text-signal">
                      hold up
                    </span>{" "}
                    in daily use
                  </h2>
                  <ResultSheet
                    summary={study.resultSummary}
                    points={study.resultPoints}
                    todo={study.resultTodo}
                  />
                </section>
              </div>
            </div>
          </div>
        </motion.article>

        {/* 8. NEXT PROJECT + MINI SIYAM CTA */}
        <div className="mt-10 space-y-5 sm:mt-14">
          <NextProjectLink next={next} />

          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[1.5rem] border border-line-strong bg-[linear-gradient(155deg,#1d1c19_0%,#121210_58%,#0b0b0a_100%)] px-6 py-7 text-bone shadow-[0_24px_60px_-28px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.09)] sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-8">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-signal/[0.12] blur-3xl"
            />
            <div className="relative min-w-0">
              <p className="text-[1.2rem] font-semibold leading-snug tracking-[-0.03em] text-bone sm:text-[1.35rem]">
                Building something like{" "}
                <span className="font-serif font-normal italic text-signal">
                  this?
                </span>
              </p>
              <p className="mt-1 text-[0.875rem] text-mute">
                Leave a quick note with Mini Siyam and I&apos;ll get back to you personally.
              </p>
            </div>
            <div className="relative flex shrink-0 flex-wrap items-center gap-2">
              <LiquidButton href="/#closing" variant="primary" size="md">
                <span>Talk to Mini Siyam</span>
                <ArrowRight size={15} />
              </LiquidButton>
              <LiquidButton
                href={`mailto:${contact.email}`}
                variant="ghost"
                size="md"
              >
                <Mail size={15} />
                <span>Email</span>
              </LiquidButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kicker({ label }: { label: string }) {
  return (
    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-dim">
      {label}
    </p>
  );
}

/* Minimal inline icons for pain-point cards */
function PainIcon({ index }: { index: number }) {
  const props = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (index === 0) {
    return (
      <svg {...props}>
        <path d="M12 3 2.5 20h19L12 3Z" />
        <path d="M12 9v5M12 17h.01" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg {...props}>
        <path d="M12 3 4 6.5v5.5c0 4.6 3.4 8.2 8 9.5 4.6-1.3 8-4.9 8-9.5V6.5L12 3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
      <path d="m3.5 12 8.5 4.5 8.5-4.5" />
      <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
    </svg>
  );
}

/* ——— Proof metric cell with one-shot count-up ——— */
function ProofCell({ metric }: { metric: ProofMetric }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? metric.value : 0);

  useEffect(() => {
    if (!inView || reduce || metric.display) return;
    const duration = 950;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(metric.value * eased));
      if (t < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [inView, reduce, metric.value, metric.display]);

  const formatted = metric.display
    ? metric.display
    : `${metric.prefix ?? ""}${val.toLocaleString("en-US")}${metric.suffix ?? ""}`;

  return (
    <div ref={ref} className="px-6 py-6 sm:px-7 sm:py-7">
      <p className="text-[2rem] font-semibold leading-none tracking-[-0.045em] text-bone tabular-nums sm:text-[2.35rem]">
        {formatted}
      </p>
      <p className="mt-2.5 text-[0.875rem] font-medium text-bone/90">
        {metric.label}
      </p>
      <p className="mt-0.5 text-[0.8125rem] text-mute">{metric.detail}</p>
    </div>
  );
}

/* ——— Fixed scroll-focusing Hard Part cards (deterministic RAF scroll tracker) ——— */
function HardPartStack({ decisions }: { decisions: readonly HardDecision[] }) {
  const reduce = useReducedMotion();
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [focused, setFocused] = useState(0);

  useEffect(() => {
    if (reduce || decisions.length <= 1) return;
    let raf = 0;

    const measure = () => {
      raf = 0;
      const focusY = window.innerHeight * 0.48;
      let bestIdx = 0;
      let bestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setFocused((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [decisions.length, reduce]);

  return (
    <div className="mt-8 space-y-5">
      {decisions.map((item, idx) => {
        const isActive = reduce || decisions.length <= 1 || focused === idx;
        return (
          <motion.article
            key={item.title}
            ref={(node) => {
              itemRefs.current[idx] = node;
            }}
            onClick={() => setFocused(idx)}
            animate={
              reduce
                ? undefined
                : {
                    opacity: isActive ? 1 : 0.4,
                    scale: isActive ? 1 : 0.98,
                  }
            }
            transition={{ duration: 0.34, ease: easeExpo }}
            className={`relative overflow-hidden rounded-2xl border p-6 transition-colors duration-300 sm:p-8 ${
              isActive
                ? "border-signal/50 bg-[#1c1a17] shadow-[0_24px_60px_-28px_rgb(0_0_0/0.85),inset_0_1px_0_rgb(255_255_255/0.08)]"
                : "border-line bg-white/[0.02] hover:opacity-75"
            }`}
          >
            {/* Active left edge seam */}
            <motion.span
              aria-hidden
              animate={reduce ? undefined : { scaleY: isActive ? 1 : 0, opacity: isActive ? 1 : 0 }}
              transition={{ duration: 0.3, ease: easeExpo }}
              className="absolute inset-y-0 left-0 w-[3px] origin-center bg-signal shadow-[0_0_12px_rgb(255_90_31/0.65)]"
            />

            <h3 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.03em] text-bone sm:text-[1.4rem]">
              {item.title}
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-line pt-5 md:grid-cols-3 md:gap-6">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dim">
                  Problem
                </p>
                <p className="mt-1.5 text-[0.875rem] leading-[1.6] text-mute">
                  {item.problem}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-signal">
                  Decision
                </p>
                <p className="mt-1.5 text-[0.875rem] leading-[1.6] text-bone/95">
                  {item.decision}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-dim">
                  Result
                </p>
                <p className="mt-1.5 text-[0.875rem] leading-[1.6] text-mute">
                  {item.result}
                </p>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

/* ——— n8n-inspired workflow canvas with bezier wires & live glowing pulse ——— */
const NODE_META: { accent: string; bg: string; icon: ReactNode }[] = [
  {
    accent: "text-signal",
    bg: "bg-signal/12 ring-signal/35",
    icon: (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M13 2 4 14h7l-1 8 10-12h-7l1-8Z" />
      </svg>
    ),
  },
  {
    accent: "text-amber-400",
    bg: "bg-amber-400/12 ring-amber-400/35",
    icon: (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />
        <path d="M2.5 10h19" />
      </svg>
    ),
  },
  {
    accent: "text-sky-400",
    bg: "bg-sky-400/12 ring-sky-400/35",
    icon: (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
        <path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" />
        <path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12" />
      </svg>
    ),
  },
  {
    accent: "text-violet-400",
    bg: "bg-violet-400/12 ring-violet-400/35",
    icon: (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    ),
  },
  {
    accent: "text-emerald-400",
    bg: "bg-emerald-400/12 ring-emerald-400/35",
    icon: (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m4 7.5 8 5.5 8-5.5" />
      </svg>
    ),
  },
];

function N8nFlowCanvas({ steps }: { steps: readonly FlowStep[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start 82%", "end 42%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.3,
  });
  const dropWire = useTransform(progress, [0.46, 0.72], [0, 1]);
  const bottomWire = useTransform(progress, [0.72, 1], [0, 1]);

  // Track active node index cleanly along scroll progress for live n8n green/orange execution highlight
  const [activeStep, setActiveStep] = useState(steps.length);
  useEffect(() => {
    if (reduce) return;
    return progress.on("change", (v) => {
      const idx = Math.round(v * (steps.length - 1));
      setActiveStep(Math.max(0, Math.min(steps.length - 1, idx)));
    });
  }, [progress, reduce, steps.length]);

  // Split nodes into a clean 2D n8n staggered serpentine graph (3 top -> curved drop -> 1 or 2 bottom centered)
  const topRow = steps.slice(0, 3);
  const bottomRow = steps.slice(3);
  const dropTargetX = bottomRow.length === 1 ? 500 : 325;
  const dropPath = `M 833 0 C 833 32, ${dropTargetX} 22, ${dropTargetX} 56`;

  return (
    <div
      ref={wrapRef}
      className="relative mt-8 overflow-hidden rounded-2xl border border-line-strong bg-[#0d0d0c] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] sm:p-7"
    >
      {/* Signature n8n dotted infinite-canvas grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:radial-gradient(rgb(236_232_223)_1px,transparent_1px)] [background-size:20px_20px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full bg-signal/[0.08] blur-3xl"
      />

      {/* Minimal n8n canvas status strip */}
      <div className="relative mb-6 flex items-center justify-between gap-3 border-b border-line pb-3 text-[0.7rem] text-mute">
        <span className="inline-flex items-center gap-2 font-mono tracking-wide text-bone/75">
          <span aria-hidden className="size-1.5 rounded-full bg-emerald-400" />
          pipeline.flow
        </span>
        <span className="font-mono text-dim">scroll to trace</span>
      </div>

      {/* Desktop 2-row n8n canvas with bezier SVG connectors */}
      <div className="relative hidden md:block">
        {/* Top row nodes */}
        <div className="relative z-10 grid grid-cols-3 gap-10">
          {topRow.map((step, i) => (
            <FlowNode
              key={step.label}
              step={step}
              meta={NODE_META[i % NODE_META.length]}
              active={reduce || i <= activeStep}
              current={!reduce && i === activeStep}
              hasIn={i > 0}
              hasOut={true}
            />
          ))}
        </div>

        {/* Horizontal connectors between top nodes */}
        <ConnectorPair count={topRow.length - 1} progress={progress} start={0} end={0.48} reduce={Boolean(reduce)} />

        {bottomRow.length > 0 && (
          <>
            {/* Curved return wire from end of top row down into first node of bottom row */}
            <div className="relative h-14 w-full" aria-hidden>
              <svg
                viewBox="0 0 1000 56"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
              >
                <path
                  d={dropPath}
                  fill="none"
                  stroke="rgba(236,232,223,0.14)"
                  strokeWidth="2"
                />
                <motion.path
                  d={dropPath}
                  fill="none"
                  stroke="#ff5a1f"
                  strokeWidth="2"
                  style={{ pathLength: reduce ? 1 : dropWire }}
                />
              </svg>
            </div>

            {/* Bottom row nodes centered */}
            <div
              className={`relative z-10 mx-auto grid gap-10 ${
                bottomRow.length === 1
                  ? "max-w-[34%] grid-cols-1"
                  : "max-w-[70%] grid-cols-2"
              }`}
            >
              {bottomRow.map((step, j) => {
                const idx = topRow.length + j;
                return (
                  <FlowNode
                    key={step.label}
                    step={step}
                    meta={NODE_META[idx % NODE_META.length]}
                    active={reduce || idx <= activeStep}
                    current={!reduce && idx === activeStep}
                    hasIn={true}
                    hasOut={j < bottomRow.length - 1}
                  />
                );
              })}
              {/* Horizontal bezier between bottom 2 nodes */}
              {bottomRow.length === 2 && (
                <svg
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-10 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                >
                  <line x1="0" y1="6" x2="100" y2="6" stroke="rgba(236,232,223,0.14)" strokeWidth="2" />
                  <motion.line
                    x1="0"
                    y1="6"
                    x2="100"
                    y2="6"
                    stroke="#ff5a1f"
                    strokeWidth="2"
                    style={{ pathLength: reduce ? 1 : bottomWire }}
                  />
                </svg>
              )}
            </div>
          </>
        )}
      </div>

      {/* Mobile clean vertical n8n chain */}
      <div className="relative pl-6 md:hidden">
        <div aria-hidden className="absolute bottom-6 left-2 top-6 w-[2px] rounded-full bg-white/[0.12]">
          <motion.div
            className="h-full w-full origin-top rounded-full bg-signal"
            style={{ scaleY: reduce ? 1 : progress }}
          />
        </div>
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <li key={step.label}>
              <FlowNode
                step={step}
                meta={NODE_META[i % NODE_META.length]}
                active={reduce || i <= activeStep}
                current={!reduce && i === activeStep}
                hasIn={false}
                hasOut={false}
              />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ConnectorPair({
  count,
  progress,
  start,
  end,
  reduce,
}: {
  count: number;
  progress: ReturnType<typeof useSpring>;
  start: number;
  end: number;
  reduce: boolean;
}) {
  const seg0 = useTransform(progress, [start, start + (end - start) / 2], [0, 1]);
  const seg1 = useTransform(progress, [start + (end - start) / 2, end], [0, 1]);
  if (count <= 0) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[2.55rem] z-0 grid grid-cols-3 gap-10">
      <div className="relative">
        <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="absolute -right-10 top-0 h-3 w-10 overflow-visible">
          <line x1="0" y1="6" x2="100" y2="6" stroke="rgba(236,232,223,0.14)" strokeWidth="2" />
          <motion.line
            x1="0"
            y1="6"
            x2="100"
            y2="6"
            stroke="#ff5a1f"
            strokeWidth="2"
            style={{ pathLength: reduce ? 1 : seg0 }}
          />
        </svg>
      </div>
      {count > 1 && (
        <div className="relative">
          <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="absolute -right-10 top-0 h-3 w-10 overflow-visible">
            <line x1="0" y1="6" x2="100" y2="6" stroke="rgba(236,232,223,0.14)" strokeWidth="2" />
            <motion.line
              x1="0"
              y1="6"
              x2="100"
              y2="6"
              stroke="#ff5a1f"
              strokeWidth="2"
              style={{ pathLength: reduce ? 1 : seg1 }}
            />
          </svg>
        </div>
      )}
    </div>
  );
}

function FlowNode({
  step,
  meta,
  active,
  current,
  hasIn,
  hasOut,
}: {
  step: FlowStep;
  meta: { accent: string; bg: string; icon: ReactNode };
  active: boolean;
  current: boolean;
  hasIn: boolean;
  hasOut: boolean;
}) {
  return (
    <div
      className={`group/node relative rounded-xl border bg-[#171614] p-4 transition-all duration-300 ${
        current
          ? "border-signal/65 shadow-[0_0_28px_-10px_rgb(255_90_31/0.6),inset_0_1px_0_rgb(255_255_255/0.09)]"
          : active
            ? "border-line-strong shadow-[0_14px_30px_-20px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.07)]"
            : "border-line opacity-55"
      }`}
    >
      {/* n8n left / right connector ports */}
      {hasIn && (
        <span
          aria-hidden
          className={`absolute -left-[6px] top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 bg-ink transition-colors duration-300 ${
            active ? "border-signal" : "border-white/25"
          }`}
        />
      )}
      {hasOut && (
        <span
          aria-hidden
          className={`absolute -right-[6px] top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 bg-ink transition-colors duration-300 ${
            active ? "border-signal" : "border-white/25"
          }`}
        />
      )}

      <div className="flex items-center gap-3">
        <div
          className={`grid size-9 shrink-0 place-items-center rounded-lg ring-1 ${meta.bg} ${meta.accent}`}
        >
          {meta.icon}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[0.875rem] font-semibold leading-tight tracking-[-0.015em] text-bone">
            {step.label}
          </p>
          <p className="mt-1 truncate text-[0.75rem] leading-snug text-mute">
            {step.detail}
          </p>
        </div>
      </div>

      {/* Tiny execution status check dot in corner once active */}
      {active && (
        <span
          aria-hidden
          className={`absolute right-2.5 top-2.5 size-1.5 rounded-full transition-colors duration-300 ${
            current ? "animate-pulse bg-signal" : "bg-emerald-400/80"
          }`}
        />
      )}
    </div>
  );
}

/* ——— Result sheet (clean, no Live / In Use stamp) ——— */
function ResultSheet({
  summary,
  points,
  todo,
}: {
  summary?: string;
  points?: readonly string[];
  todo?: string;
}) {
  return (
    <div className="relative mt-8 overflow-hidden rounded-2xl border border-line-strong bg-[linear-gradient(155deg,#1c1a17_0%,#141311_65%,#11100e_100%)] p-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.07)] sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-signal/[0.1] blur-3xl"
      />
      <div className="relative max-w-[54ch]">
        {summary ? (
          <p className="text-[1.2rem] font-medium leading-[1.48] tracking-[-0.02em] text-bone sm:text-[1.35rem]">
            {summary}
          </p>
        ) : (
          <p className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-3 text-[0.875rem] leading-relaxed text-mute">
            {todo ?? "TODO: Add verified outcome details for this project."}
          </p>
        )}

        {points && points.length > 0 && (
          <ul className="mt-5 space-y-2 text-[0.9rem] text-mute">
            {points.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <span
                  aria-hidden
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-signal"
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ——— Next project card with screenshot preview on hover ——— */
function NextProjectLink({ next }: { next: CaseStudy }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={`/works/${next.work.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative flex flex-col gap-5 overflow-hidden rounded-[1.5rem] border border-line-strong bg-[#151513] p-6 transition-colors duration-300 hover:border-signal/45 sm:flex-row sm:items-center sm:justify-between sm:p-9"
    >
      <div className="min-w-0">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-dim">
          Next file
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-3 text-[1.85rem] font-semibold leading-[1.02] tracking-[-0.045em] text-bone sm:text-[2.6rem]">
          <span className="transition-colors group-hover:text-signal">
            {next.work.name}
          </span>
          <ArrowRight
            size={24}
            className="shrink-0 text-signal transition-transform duration-300 ease-out-expo group-hover:translate-x-1.5"
          />
        </p>
        <p className="mt-2 max-w-[44ch] text-[0.9375rem] text-mute">
          {next.work.teaser}
        </p>
      </div>

      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-line-strong bg-ink-2 sm:w-56 md:w-64">
        <AnimatePresence initial={false}>
          <motion.div
            key={next.work.slug}
            animate={
              reduce
                ? undefined
                : {
                    scale: hovered ? 1.06 : 1,
                    opacity: hovered ? 1 : 0.85,
                  }
            }
            transition={{ duration: 0.45, ease: easeExpo }}
            className="relative h-full w-full"
          >
            <Image
              src={next.work.cover.src}
              alt={`${next.work.name} preview`}
              fill
              sizes="(min-width: 768px) 256px, calc(100vw - 64px)"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </Link>
  );
}
