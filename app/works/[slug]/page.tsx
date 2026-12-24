import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectFileView } from "@/components/case-study/ProjectFileView";
import {
  caseStudies,
  getCaseStudy,
  getNextCaseStudy,
} from "@/content/caseStudies";
import { profile, siteUrl } from "@/content/profile";

export function generateStaticParams() {
  return caseStudies.map((item) => ({ slug: item.work.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) {
    return { title: `Not found · ${profile.name}` };
  }

  const { work } = study;
  const title = `${work.name} — Case Study · ${profile.name}`;
  const description = work.teaser;
  const url = `/works/${work.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: profile.name,
      authors: [profile.name],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const next = getNextCaseStudy(slug);
  const { work } = study;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.name,
    description: work.teaser,
    url: `${siteUrl}/works/${work.slug}`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    keywords: work.stack.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectFileView study={study} next={next} />
    </>
  );
}
