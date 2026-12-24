import type { Metadata } from "next";
import { ArrowLeft } from "@/components/icons";
import { LiquidButton } from "@/components/LiquidButton";
import { WorkBrowser } from "@/components/WorkBrowser";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/caseStudies";
import { work } from "@/content/work";

const title = `Work · ${profile.name}`;
const description = "Web apps I’ve built, from enrollment and rental management to online stores.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/works" },
  openGraph: { title, description, type: "website", url: "/works" },
  twitter: { card: "summary_large_image", title, description },
};

export default function WorksPage() {
  const caseStudySlugs = new Set(caseStudies.map((item) => item.work.slug));
  const projects = work.map(({ id, slug, featured, name, kind, teaser, stack, cover, liveUrl, codeUrl }) => ({
    id, slug, featured, name, kind, teaser, stack, cover, liveUrl, codeUrl,
    hasCaseStudy: caseStudySlugs.has(slug),
  }));

  return (
    <div className="mx-auto max-w-[78rem] px-5 pb-16 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 sm:pb-24">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.8125rem]">
        <LiquidButton href="/" variant="ghost" size="sm" className="-ml-2 text-mute">
          <ArrowLeft size={14} />
          <span>{profile.name}</span>
        </LiquidButton>
        <span aria-hidden className="text-dim">/</span>
        <span aria-current="page" className="text-bone">Work</span>
      </nav>

      <main className="pt-12 sm:pt-20">
        <header className="fade-up mb-8 sm:mb-10">
          <h1 className="text-[2.75rem] font-semibold leading-[0.95] tracking-[-0.05em] sm:text-[4rem]">
            Work<span className="text-signal">.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-mute">{description}</p>
        </header>

        <WorkBrowser projects={projects} />
      </main>
    </div>
  );
}
