#!/usr/bin/env node
/**
 * Reproducible Production SEO / AEO / GEO / SSR / Privacy Verification Suite.
 *
 * Usage:
 *   npm run build && npm run start -- -p 3105
 *   npm run verify:seo
 *   # or override target origin:
 *   BASE_URL=http://localhost:3000 npm run verify:seo
 */

import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL || "http://localhost:3105").replace(/\/$/, "");
const SITE = "https://rahulshekhawat.dev";
const EXPECTED_LINKEDIN = "https://www.linkedin.com/in/rahul-singh-shekhawat-hrshw/";
const OLD_LINKEDIN_TOKEN = "rahul-singh-shekhawat-b4ba481ab";

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function extractAllJsonLd(html) {
  const blocks = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch (e) {
      blocks.push({ __parseError: String(e), raw: m[1].slice(0, 200) });
    }
  }
  return blocks;
}

async function fetchText(routePath) {
  const res = await fetch(BASE + routePath, { redirect: "manual" });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text };
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (/\.(ts|tsx|js|mjs|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const failures = [];
const checks = [];

function assert(cond, label, detail = "") {
  if (cond) {
    checks.push(`PASS: ${label}${detail ? ` (${detail})` : ""}`);
  } else {
    failures.push(`FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function main() {
  // Wait briefly if server was just started
  let serverReady = false;
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch(BASE + "/robots.txt");
      if (r.ok) {
        serverReady = true;
        break;
      }
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  assert(serverReady, `Target server reachable at ${BASE}`);
  if (!serverReady) {
    console.error(`Server not reachable at ${BASE}. Start with: npm run start -- -p 3105`);
    process.exit(1);
  }

  // 0. Static codebase integrity: no UA/Lighthouse sniffing, no stale LinkedIn URL, no unlabelled form fields
  const srcFiles = walkFiles(path.resolve("src"));
  const uaHits = [];
  const staleLinkedinHits = [];
  const unnamedInputHits = [];
  const overbroadClaimHits = [];
  for (const f of srcFiles) {
    const content = fs.readFileSync(f, "utf8");
    const rel = path.relative(process.cwd(), f);
    if (/navigator\.userAgent|Chrome-Lighthouse|HeadlessChrome/i.test(content)) {
      uaHits.push(rel);
    }
    if (content.includes(OLD_LINKEDIN_TOKEN)) {
      staleLinkedinHits.push(rel);
    }
    if (/100% PII|completely risk-free|35% average AWS spend/i.test(content)) {
      overbroadClaimHits.push(rel);
    }
    if (f.endsWith(".tsx")) {
      const tags = content.match(/<(input|textarea|select)\b[\s\S]*?>/g) || [];
      for (const tag of tags) {
        if (!/\bid=/.test(tag) && !/\bname=/.test(tag)) {
          unnamedInputHits.push(rel);
        }
      }
    }
  }
  assert(uaHits.length === 0, "Zero user-agent or Lighthouse sniffing in src/", uaHits.join(", "));
  assert(
    staleLinkedinHits.length === 0,
    "Zero stale LinkedIn URLs remaining in src/",
    staleLinkedinHits.join(", ")
  );
  assert(
    overbroadClaimHits.length === 0,
    "Zero overbroad compliance/metric claims in src/",
    overbroadClaimHits.join(", ")
  );
  assert(
    unnamedInputHits.length === 0,
    "All <input>/<textarea>/<select> elements have id or name attributes",
    unnamedInputHits.join(", ")
  );

  // 1. Sitemap
  const sm = await fetchText("/sitemap.xml");
  assert(sm.status === 200, "GET /sitemap.xml HTTP 200");
  const locMatches = [...sm.text.matchAll(/<loc>(https:\/\/rahulshekhawat\.dev[^<]*)<\/loc>/g)].map(
    (m) => m[1]
  );
  assert(locMatches.length === 24, "Sitemap contains 24 public URLs", `found ${locMatches.length}`);
  assert(
    locMatches.includes(`${SITE}/insights/nowverse-config-driven-ai-intelligence-engine`),
    "Sitemap includes Nowverse technical teardown article"
  );
  assert(sm.text.includes("/rahul-hd.webp"), "Sitemap references /rahul-hd.webp");
  assert(!sm.text.includes("/rahul.png"), "Sitemap no longer references 1.9MB /rahul.png");
  assert(
    !sm.text.includes("/admin") && !sm.text.includes("/hire"),
    "Sitemap excludes private /admin and /hire routes"
  );

  // 2. robots.txt (Google official noindex + robots.txt compliance)
  const robots = await fetchText("/robots.txt");
  assert(robots.status === 200, "GET /robots.txt HTTP 200");
  assert(robots.text.includes("Disallow: /api"), "robots.txt disallows /api");
  assert(
    !/Disallow:\s*\/admin\b/i.test(robots.text) && !/Disallow:\s*\/hire\b/i.test(robots.text),
    "robots.txt leaves /admin and /hire crawlable so search engines can observe noindex"
  );

  // 3. Private routes /admin and /hire: both HTTP X-Robots-Tag AND meta robots noindex, nofollow
  for (const p of ["/admin", "/hire"]) {
    const r = await fetchText(p);
    const xrt = (r.headers.get("x-robots-tag") || "").toLowerCase();
    const metaNoindex = /<meta[^>]*name=["']robots["'][^>]*noindex/i.test(r.text);
    assert(
      xrt.includes("noindex") && xrt.includes("nofollow"),
      `${p} sends X-Robots-Tag: noindex, nofollow`,
      `got "${xrt}"`
    );
    assert(metaNoindex, `${p} renders <meta name="robots" content="noindex, ...">`);
  }

  // 4. Admin API authentication protection preserved
  for (const apiPath of ["/api/feedback/admin", "/api/contact/admin", "/api/inquiries/admin"]) {
    const r = await fetchText(apiPath);
    const xrt = (r.headers.get("x-robots-tag") || "").toLowerCase();
    assert(
      r.status === 401 || r.status === 403 || r.status === 503,
      `Unauthenticated GET ${apiPath} rejected`,
      `status=${r.status}`
    );
    assert(xrt.includes("noindex"), `${apiPath} sends X-Robots-Tag: noindex`, `got "${xrt}"`);
  }

  // 5. llms.txt, llms-full.txt, rss.xml
  const llms = await fetchText("/llms.txt");
  assert(llms.status === 200, "GET /llms.txt HTTP 200");
  assert(!/guaranteed\s+PII\s+elimination/i.test(llms.text), "/llms.txt avoids overbroad PII claim");
  assert(/early[\s-]access/i.test(llms.text), "/llms.txt reflects Observyze Early Access status");
  assert(llms.text.includes(EXPECTED_LINKEDIN), "/llms.txt uses canonical LinkedIn URL");
  assert(!llms.text.includes(OLD_LINKEDIN_TOKEN), "/llms.txt has no stale LinkedIn URL");

  const llmsFull = await fetchText("/llms-full.txt");
  assert(llmsFull.status === 200, "GET /llms-full.txt HTTP 200");
  assert(llmsFull.text.includes("**Q&A**:"), "/llms-full.txt includes AEO Q&A corpus");
  assert(llmsFull.text.includes(EXPECTED_LINKEDIN), "/llms-full.txt uses canonical LinkedIn URL");
  assert(!llmsFull.text.includes(OLD_LINKEDIN_TOKEN), "/llms-full.txt has no stale LinkedIn URL");

  const rss = await fetchText("/rss.xml");
  assert(rss.status === 200, "GET /rss.xml HTTP 200");

  // 6. Homepage SSR (No-JS)
  const home = await fetchText("/");
  const h1Matches = [...home.text.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    stripTags(m[1])
  );
  assert(h1Matches.length === 1, "Home has exactly 1 <h1>", `found ${h1Matches.length}`);
  assert(
    h1Matches[0] === "Rahul Singh Shekhawat | Cloud & AI Systems Engineer",
    "Home <h1> text is clean & exact",
    `got "${h1Matches[0]}"`
  );
  assert(!/FRAME\s*·\s*UI\/UX/.test(h1Matches[0] || ""), "Home <h1> has no badge pollution");
  assert(home.text.includes('id="hero-intro"'), "Home SSR includes #hero-intro");
  const heroStart = home.text.indexOf('id="section-hero"');
  const aboutStart = home.text.indexOf('id="section-about"');
  const heroSlice =
    heroStart >= 0 && aboutStart > heroStart ? home.text.slice(heroStart, aboutStart) : "";
  const heroOpacityZero = (heroSlice.match(/opacity:\s*0(?![.\d])/g) || []).length;
  assert(heroOpacityZero === 0, "Hero SSR HTML has zero opacity:0 blocks", `found ${heroOpacityZero}`);
  const caseStudyAnchors = [...home.text.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)].filter(
    (m) => stripTags(m[1]).toLowerCase() === "case study"
  );
  assert(
    caseStudyAnchors.length === 0,
    "Home has zero generic 'Case Study' anchor labels",
    `found ${caseStudyAnchors.length}`
  );
  assert(!/<img[^>]*src=["']\/rahul\.png["']/i.test(home.text), "Home SSR has zero raw /rahul.png");
  assert(home.text.includes("rahul-hd.webp"), "Home SSR references /rahul-hd.webp");
  assert(!home.text.includes("INITIALIZING"), "CinematicBootCurtain removed from SSR HTML");
  assert(
    home.text.includes("https://nowverse.rahulshekhawat.dev"),
    "Home SSR links to live Nowverse subdomain"
  );

  // 7. /insights SSR (No-JS)
  const insights = await fetchText("/insights");
  assert(!insights.text.includes("Loading articles"), "/insights SSR has no loading fallback");
  const insightSlugs = new Set(
    [...insights.text.matchAll(/href="(\/insights\/[a-z0-9-]+)"/gi)].map((m) => m[1])
  );
  assert(
    insightSlugs.size === 12,
    "/insights SSR renders all 12 published article links",
    `found ${insightSlugs.size}`
  );

  // 8. Crawl all 23 sitemap URLs
  const titles = new Map();
  const descs = new Map();
  const internalLinks = new Set();
  const badWikidata = ["Q1047510", "Q28136841", "Q123338998", "Q17072716", "Q4654231"];
  const expectedGoodWikidata = ["Q456157", "Q3958022", "Q121362277"];
  const foundGoodWikidata = new Set();
  let totalFaqMatched = 0;
  let q17OnServerless = false;

  for (const url of locMatches) {
    const routePath = url.replace(SITE, "") || "/";
    const res = await fetchText(routePath);
    assert(res.status === 200, `Crawl ${routePath} HTTP 200`, `status=${res.status}`);
    assert(
      !res.text.includes(OLD_LINKEDIN_TOKEN),
      `${routePath} has no stale LinkedIn URL`
    );

    const titleMatch = res.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripTags(titleMatch[1]) : "";
    assert(title.length > 0, `${routePath} has non-empty <title>`);
    if (titles.has(title)) {
      failures.push(`FAIL: Duplicate <title> on ${routePath} and ${titles.get(title)}: "${title}"`);
    } else {
      titles.set(title, routePath);
    }

    const descMatch =
      res.text.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      res.text.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
    const desc = descMatch ? decodeEntities(descMatch[1]).trim() : "";
    assert(desc.length > 0, `${routePath} has non-empty meta description`);
    if (descs.has(desc)) {
      failures.push(`FAIL: Duplicate meta description on ${routePath} and ${descs.get(desc)}`);
    } else {
      descs.set(desc, routePath);
    }

    const canonMatch =
      res.text.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i) ||
      res.text.match(/<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i);
    const canon = canonMatch ? canonMatch[1] : "";
    const expectedCanon = routePath === "/" ? SITE : SITE + routePath;
    assert(
      canon === expectedCanon || canon === expectedCanon + "/",
      `${routePath} canonical matches`,
      `got "${canon}"`
    );

    const robotsMeta = res.text.match(
      /<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i
    );
    assert(!robotsMeta || !/noindex/i.test(robotsMeta[1]), `${routePath} is indexable`);

    const h1s = [...res.text.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert(h1s.length === 1, `${routePath} has exactly 1 <h1>`, `found ${h1s.length}`);

    for (const m of res.text.matchAll(/href=["'](\/[^"'#?]*)/gi)) {
      const target = m[1];
      if (!target.startsWith("/_next") && !target.startsWith("/api/") && !target.includes(".")) {
        internalLinks.add(target);
      }
    }

    const jsonlds = extractAllJsonLd(res.text);
    for (const block of jsonlds) {
      assert(!block.__parseError, `${routePath} valid JSON-LD`, block.__parseError || "");
      const raw = JSON.stringify(block);
      for (const badId of badWikidata) {
        if (raw.includes(badId)) {
          failures.push(`FAIL: ${routePath} JSON-LD contains invalid Wikidata ID ${badId}`);
        }
      }
      for (const goodId of expectedGoodWikidata) {
        if (raw.includes(goodId)) foundGoodWikidata.add(goodId);
      }

      const nodes = Array.isArray(block["@graph"]) ? block["@graph"] : [block];
      for (const node of nodes) {
        if (node && node["@type"] === "Person" && Array.isArray(node.sameAs)) {
          const allowed = new Set([
            "https://github.com/Hrshw",
            EXPECTED_LINKEDIN,
            "https://www.instagram.com/hr.shw/",
          ]);
          const extra = node.sameAs.filter((u) => !allowed.has(u));
          assert(
            node.sameAs.length === 3 && extra.length === 0,
            `${routePath} Person.sameAs has only 3 canonical personal profiles`,
            JSON.stringify(node.sameAs)
          );
        }

        if (node && node["@type"] === "FAQPage" && Array.isArray(node.mainEntity)) {
          const visibleH2s = [...res.text.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) =>
            stripTags(m[1])
          );
          const visibleAeoAnswers = [
            ...res.text.matchAll(/<p[^>]*class="[^"]*aeo-answer[^"]*"[^>]*>([\s\S]*?)<\/p>/gi),
          ].map((m) => stripTags(m[1]));

          for (const q of node.mainEntity) {
            const qName = (q.name || "").trim();
            const qAns = (q.acceptedAnswer?.text || "").trim();
            const h2Ok = visibleH2s.includes(qName);
            const ansOk = visibleAeoAnswers.includes(qAns);
            assert(
              h2Ok && ansOk,
              `${routePath} FAQ 1:1 parity: "${qName.slice(0, 42)}..."`,
              `h2=${h2Ok}, ans=${ansOk}`
            );
            if (h2Ok && ansOk) totalFaqMatched++;
            if (
              routePath === "/specialization/serverless-engineer" &&
              qName === "How do you stop Lambda from exhausting database connections?"
            ) {
              q17OnServerless = true;
            }
          }
        }
      }
    }
  }

  assert(titles.size === 24, "All 24 pages have unique <title>", `${titles.size}/24`);
  assert(descs.size === 24, "All 24 pages have unique meta descriptions", `${descs.size}/24`);
  assert(
    expectedGoodWikidata.every((id) => foundGoodWikidata.has(id)),
    "Verified Wikidata IDs present in JSON-LD",
    [...foundGoodWikidata].join(", ")
  );
  assert(
    totalFaqMatched === 18,
    "All 18 FAQPage items match visible H2 + .aeo-answer 1:1",
    `matched ${totalFaqMatched}`
  );
  assert(
    q17OnServerless,
    "Q17 ('How do you stop Lambda from exhausting database connections?') verified on /specialization/serverless-engineer"
  );

  // 9. Verify all discovered internal links return < 400
  const brokenLinks = [];
  for (const link of internalLinks) {
    const r = await fetch(BASE + link, { redirect: "manual" });
    if (r.status >= 400) brokenLinks.push(`${link} -> ${r.status}`);
  }
  assert(
    brokenLinks.length === 0,
    `All ${internalLinks.size} internal routes return <400`,
    brokenLinks.join(", ")
  );

  // 10. Verify /api/contact validation rejects invalid fields with 400
  const contactRes = await fetch(BASE + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      formStartedAt: Date.now() - 10_000,
      name: "",
      email: "not-an-email",
      message: "",
    }),
  });
  assert(
    contactRes.status === 400,
    "POST /api/contact rejects invalid payload with 400",
    `got ${contactRes.status}`
  );

  console.log(`\n=== SEO / AEO / GEO / PRIVACY VERIFICATION SUMMARY ===`);
  console.log(`Target: ${BASE}`);
  console.log(`Passed: ${checks.length}`);
  console.log(`Failed: ${failures.length}`);
  if (failures.length > 0) {
    console.log("\nFAILURES:");
    for (const f of failures) console.log("  " + f);
    process.exit(1);
  }
  console.log("ALL CHECKS PASSED!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
