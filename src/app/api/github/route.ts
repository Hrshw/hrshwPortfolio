import { NextResponse } from "next/server";

export interface GitHubTelemetryResponse {
  username: string;
  publicRepos: number;
  followers: number;
  recentRepos: {
    name: string;
    description: string | null;
    language: string | null;
    stars: number;
    url: string;
    updatedAt: string;
  }[];
  source: "live" | "fallback";
}

const FALLBACK_DATA: GitHubTelemetryResponse = {
  username: "Hrshw",
  publicRepos: 20,
  followers: 15,
  recentRepos: [
    {
      name: "env-secret-lock",
      description:
        "Local-first developer environment secret manager CLI with AES-256-GCM encryption and Git pre-commit guard.",
      language: "TypeScript",
      stars: 0,
      url: "https://github.com/Hrshw/env-secret-lock",
      updatedAt: "2026-03-01T00:00:00Z",
    },
  ],
  source: "fallback",
};

interface GitHubUserPayload {
  public_repos?: number;
  followers?: number;
}

interface GitHubRepoPayload {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
  fork: boolean;
}

export async function GET() {
  try {
    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "rahul-shekhawat-portfolio",
    };

    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/Hrshw", {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch("https://api.github.com/users/Hrshw/repos?sort=pushed&per_page=6", {
        headers,
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return NextResponse.json(FALLBACK_DATA, {
        headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
      });
    }

    const user = (await userRes.json()) as GitHubUserPayload;
    const repos = (await reposRes.json()) as GitHubRepoPayload[];

    const recentRepos = Array.isArray(repos)
      ? repos
          .filter((r) => !r.fork)
          .slice(0, 3)
          .map((r) => ({
            name: r.name,
            description: r.description,
            language: r.language,
            stars: r.stargazers_count,
            url: r.html_url,
            updatedAt: r.pushed_at,
          }))
      : FALLBACK_DATA.recentRepos;

    const payload: GitHubTelemetryResponse = {
      username: "Hrshw",
      publicRepos: user.public_repos ?? FALLBACK_DATA.publicRepos,
      followers: user.followers ?? FALLBACK_DATA.followers,
      recentRepos: recentRepos.length ? recentRepos : FALLBACK_DATA.recentRepos,
      source: "live",
    };

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  } catch {
    return NextResponse.json(FALLBACK_DATA, {
      headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800" },
    });
  }
}
