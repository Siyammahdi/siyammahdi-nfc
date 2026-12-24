import { ImageResponse } from "next/og";
import { getCaseStudy } from "@/content/caseStudies";
import { profile } from "@/content/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CaseStudyOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  const name = study?.work.name ?? "Case Study";
  const teaser = study?.work.teaser ?? "Engineering work and decisions.";
  const kind = study?.work.kind ?? "Work";
  const client = study?.work.client;
  const stackLine = study?.work.stack.slice(0, 5).join(" · ") ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#0d0d0c",
          color: "#ece8df",
          padding: "56px 64px",
        }}
      >
        {/* Raised dark Work File tab */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#151513",
              border: "2px solid rgba(236,232,223,0.16)",
              borderBottom: "none",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              padding: "12px 24px",
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#9a968c",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 99,
                background: "#ff5a1f",
              }}
            />
            Work file
          </div>
        </div>

        {/* Main dark carbon sheet */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "linear-gradient(155deg, #1b1a17 0%, #131311 55%, #0e0e0c 100%)",
            border: "2px solid rgba(236,232,223,0.16)",
            borderRadius: 28,
            borderTopLeftRadius: 0,
            padding: "48px 56px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <div style={{ display: "flex", fontSize: 22, color: "#9a968c" }}>
              {client ? `${kind} · ${client}` : kind}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 78,
                fontWeight: 700,
                lineHeight: 0.98,
                letterSpacing: -3.5,
                color: "#ece8df",
              }}
            >
              {name}
              <span style={{ color: "#ff5a1f" }}>.</span>
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 28,
                lineHeight: 1.35,
                color: "#9a968c",
                maxWidth: 920,
              }}
            >
              {teaser}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "2px solid rgba(236,232,223,0.1)",
              paddingTop: 22,
              fontSize: 20,
              color: "#7a746a",
            }}
          >
            <div style={{ display: "flex" }}>{stackLine}</div>
            <div style={{ display: "flex", fontWeight: 600, color: "#ece8df" }}>
              {profile.name}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
