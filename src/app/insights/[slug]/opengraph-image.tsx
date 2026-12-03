import { ImageResponse } from "next/og";
import { getInsightBySlugOrNull, getInsightSlugs } from "@/lib/insights";
import { readingTimeMinutes } from "@/lib/markdown-toc";

export const runtime = "nodejs";
export const alt = "Technical article by Rahul Singh Shekhawat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return getInsightSlugs().map((slug) => ({ slug: slug.replace(/\.md$/, "") }));
}

function cleanForSatori(input: string): string {
  return input
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u00b7\u2022]/g, "/")
    .replace(/\u2192/g, "->")
    .replace(/\u20b9/g, "INR ")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getInsightBySlugOrNull(slug);

  const rawTitle = post?.title ?? "Engineering Insights";
  const title = cleanForSatori(rawTitle);
  const tag = cleanForSatori(post?.tags[0] ?? "Engineering").toUpperCase();
  const minutes = post ? readingTimeMinutes(post.content) : 5;
  const dateLabel = cleanForSatori(post?.updated ?? post?.date ?? "");

  const titleSize = title.length > 68 ? 52 : title.length > 52 ? 58 : 66;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "28px",
          backgroundColor: "#06080F",
          backgroundImage:
            "radial-gradient(circle at 14% 6%, rgba(34,211,238,0.22), rgba(6,8,15,0) 52%), radial-gradient(circle at 88% 96%, rgba(167,139,250,0.2), rgba(6,8,15,0) 55%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 54px",
            borderRadius: "24px",
            border: "1px solid rgba(255,255,255,0.1)",
            backgroundColor: "rgba(9,11,18,0.72)",
            color: "#f8fafc",
          }}
        >
          {/* Top metadata row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 18px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(34,211,238,0.14)",
                  border: "1px solid rgba(34,211,238,0.35)",
                  color: "#22d3ee",
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: 2,
                }}
              >
                {tag}
              </div>
              <div
                style={{
                  fontSize: 20,
                  color: "#94a3b8",
                  letterSpacing: 1.5,
                  fontWeight: 600,
                }}
              >
                {`${minutes} MIN READ`}
              </div>
            </div>

            {dateLabel ? (
              <div style={{ fontSize: 20, color: "#64748b", fontWeight: 500 }}>
                {dateLabel}
              </div>
            ) : null}
          </div>

          {/* Article Title */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              maxWidth: "1020px",
            }}
          >
            <div
              style={{
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 1.14,
                letterSpacing: -1.4,
                color: "#f8fafc",
              }}
            >
              {title}
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "1px",
                backgroundColor: "rgba(255,255,255,0.12)",
                display: "flex",
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#22d3ee",
                  letterSpacing: -0.4,
                }}
              >
                rahulshekhawat.dev
              </div>
              <div style={{ fontSize: 22, color: "#94a3b8", fontWeight: 500 }}>
                Rahul Singh Shekhawat / AWS / Node.js / AI
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    }
  );
}
