"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Close, GitHub } from "@/components/icons";
import { LiquidButton } from "@/components/LiquidButton";
import { Reveal } from "@/components/Reveal";
import { TechMarquee } from "@/components/TechMarquee";
import type { Work } from "@/content/work";

const pageSize = 9;

export type WorkPreview = Pick<Work,
  "id" | "slug" | "featured" | "name" | "kind" | "teaser" | "stack" | "cover" | "liveUrl" | "codeUrl"
> & { hasCaseStudy: boolean };

export function WorkBrowser({ projects }: { projects: readonly WorkPreview[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const categories = [...new Set(projects.map((item) => item.kind))];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = projects.filter((item) => {
    const searchable = [item.name, item.kind, item.teaser, ...item.stack].join(" ").toLowerCase();
    return (category === null || item.kind === category) && terms.every((term) => searchable.includes(term));
  });
  const visible = filtered.slice(0, visibleCount);

  function resetFilters() {
    setCategory(null);
    setQuery("");
    setVisibleCount(pageSize);
  }

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-1.5">
          {[null, ...categories].map((kind) => (
            <LiquidButton
              key={kind ?? "all"}
              variant={category === kind ? "primary" : "ghost"}
              size="sm"
              aria-pressed={category === kind}
              aria-controls="project-list"
              onClick={() => {
                setCategory(kind);
                setVisibleCount(pageSize);
              }}
            >
              <span>{kind ?? "All"}</span>
            </LiquidButton>
          ))}
        </div>

        <div role="search" className="relative w-full sm:w-56 sm:shrink-0">
          <label htmlFor="project-search" className="sr-only">Search projects</label>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(pageSize);
            }}
            placeholder="Search projects…"
            aria-controls="project-list"
            className="pill min-h-11 w-full rounded-full pl-9 pr-12 text-base text-bone placeholder:text-mute sm:text-[0.8125rem] [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query && (
            <LiquidButton
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setVisibleCount(pageSize);
              }}
              className="absolute right-0.5 top-1/2 size-10 min-h-10 -translate-y-1/2 text-bone/80"
            >
              <Close size={15} />
            </LiquidButton>
          )}
        </div>
      </div>

      <p role="status" className="sr-only">
        {filtered.length === 0 ? "No projects found." : `Showing ${visible.length} of ${filtered.length} matching projects.`}
      </p>
      <div id="project-list" className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, index) => (
          <Reveal key={item.id} className="min-w-0 motion-reduce:!transform-none motion-reduce:!opacity-100">
            <ProjectCard item={item} eager={index < 3} />
          </Reveal>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center">
          <h2 className="text-lg font-medium text-bone">No projects found</h2>
          <p className="mt-2 text-[0.9375rem] text-mute">Try another name, technology or category.</p>
          <LiquidButton variant="primary" size="md" onClick={resetFilters} className="mt-4">
            <Close size={15} />
            <span>Clear filters</span>
          </LiquidButton>
        </div>
      )}

      {visible.length < filtered.length && (
        <div className="mt-10 flex justify-center">
          <LiquidButton
            variant="secondary"
            size="md"
            aria-controls="project-list"
            onClick={() => setVisibleCount((count) => count + pageSize)}
          >
            <span>Show more projects</span>
            <ArrowRight size={15} />
          </LiquidButton>
        </div>
      )}
    </>
  );
}

function ProjectCard({ item, eager }: { item: WorkPreview; eager: boolean }) {
  const caseStudyUrl = `/works/${item.slug}`;
  const primaryUrl = item.hasCaseStudy ? caseStudyUrl : (item.liveUrl ?? item.codeUrl ?? caseStudyUrl);
  const primaryExternal = !item.hasCaseStudy;

  return (
    <article
      aria-labelledby={`${item.id}-title`}
      className="group flex h-full min-w-0 flex-col"
    >
      <Link
        href={primaryUrl}
        prefetch={false}
        target={primaryExternal ? "_blank" : undefined}
        rel={primaryExternal ? "noopener noreferrer" : undefined}
        aria-label={item.hasCaseStudy ? `${item.name} case study` : `${item.name} on GitHub`}
        className="relative block aspect-video overflow-hidden rounded-2xl border border-line bg-ink-2 transition-colors duration-500 hover:border-signal/40"
      >
        <Image
          src={item.cover.src}
          alt={`${item.name}: ${item.cover.label}`}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1248px) 379px, (min-width: 1024px) calc((100vw - 112px) / 3), (min-width: 640px) calc((100vw - 88px) / 2), calc(100vw - 40px)"
          className="object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.045] motion-reduce:transform-none"
        />
        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#0d0d0c]/75 px-2.5 py-1.5 text-[0.625rem] font-semibold uppercase leading-none tracking-[0.12em] text-bone/95 shadow-[0_6px_18px_-6px_rgb(0_0_0/0.65),inset_0_1px_0_rgb(255_255_255/0.14)] backdrop-blur-md">
          <span aria-hidden className="size-1.5 rounded-full bg-signal" />
          <span>{item.kind}</span>
        </span>
      </Link>

      <div className="mt-4 flex min-w-0 flex-1 flex-col">
        <h2
          id={`${item.id}-title`}
          className="text-xl font-medium leading-[1.2] tracking-[-0.025em] text-bone"
        >
          <Link
            href={primaryUrl}
            prefetch={false}
            target={primaryExternal ? "_blank" : undefined}
            rel={primaryExternal ? "noopener noreferrer" : undefined}
            className="transition-colors hover:text-signal"
          >
            {item.name}
          </Link>
        </h2>
        <p className="mt-2 text-[0.875rem] leading-relaxed text-mute">{item.teaser}</p>

        <div className="mt-3 min-w-0">
          <TechMarquee
            stack={item.stack}
            label={`${item.name} stack`}
            compact
          />
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
          {item.hasCaseStudy ? (
            <LiquidButton
              href={caseStudyUrl}
              prefetch={false}
              variant="secondary"
              size="sm"
              aria-label={`${item.name} case study`}
            >
              <span>Case study</span>
              <ArrowRight size={14} />
            </LiquidButton>
          ) : (
            <LiquidButton
              href={primaryUrl}
              variant="secondary"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${item.name} on GitHub`}
            >
              <span>View project</span>
              <ArrowUpRight size={14} />
            </LiquidButton>
          )}
          <ProjectLink href={item.liveUrl} label="Live site" name={item.name} />
          <ProjectLink href={item.codeUrl} label="GitHub" name={item.name} />
        </div>
      </div>
    </article>
  );
}

function ProjectLink({ href, label, name }: { href?: string; label: "Live site" | "GitHub"; name: string }) {
  if (!href) {
    return (
      <span className="button button-ghost button-sm" aria-disabled="true" title={`${label} unavailable`}>
        {label === "GitHub" && <GitHub size={14} />}
        <span>{label}<span className="sr-only"> unavailable</span></span>
        {label === "Live site" && <ArrowUpRight size={14} />}
      </span>
    );
  }

  return (
    <LiquidButton
      href={href}
      variant="ghost"
      size="sm"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} ${label} (opens in a new tab)`}
    >
      {label === "GitHub" && <GitHub size={14} />}
      <span>{label}</span>
      {label === "Live site" && <ArrowUpRight size={14} />}
    </LiquidButton>
  );
}
