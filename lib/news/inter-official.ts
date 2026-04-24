import "server-only";

import type { NewsIngestCandidate } from "@/lib/types";

const INTER_OFFICIAL_NEWS_URL = "https://www.inter.it/en/news";

function stripHtml(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value: string) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function buildCandidateId(href: string) {
  return href.replace(/^\/+/, "").replace(/[^\w-]+/g, "-");
}

function inferCategory(text: string) {
  const normalized = text.toLowerCase();

  if (normalized.includes("coppa")) {
    return "Coppa Italia";
  }

  if (normalized.includes("serie a")) {
    return "Serie A";
  }

  if (normalized.includes("women")) {
    return "Inter Women";
  }

  if (normalized.includes("club")) {
    return "Klub";
  }

  return "Resmi Inter";
}

function buildExcerpt(text: string) {
  const cleaned = text.replace(/\s+/g, " ").trim();

  if (cleaned.length <= 170) {
    return cleaned;
  }

  return `${cleaned.slice(0, 167).trimEnd()}...`;
}

function parseInterOfficialLinks(html: string) {
  const matches = Array.from(
    html.matchAll(/href="(?<href>\/en\/news\/[^"#?]+)"(?<attrs>[^>]*)>(?<inner>[\s\S]{0,1800}?)<\/a>/gi)
  );
  const seen = new Set<string>();
  const candidates: NewsIngestCandidate[] = [];

  for (const match of matches) {
    const href = match.groups?.href;
    const inner = match.groups?.inner;

    if (!href || !inner || seen.has(href)) {
      continue;
    }

    const text = stripHtml(inner);

    if (!text || text.length < 28) {
      continue;
    }

    const pieces = text
      .split(/\s+(?:—|–|-)\s+/)
      .map((piece) => piece.trim())
      .filter(Boolean);
    const title = decodeHtml(pieces.at(-1) ?? text);

    if (title.length < 20) {
      continue;
    }

    seen.add(href);

    candidates.push({
      id: buildCandidateId(href),
      sourceSlug: "inter-it",
      sourceName: "Inter.it",
      sourceRegion: "official",
      category: inferCategory(text),
      title,
      excerpt: buildExcerpt(text.replace(title, "").trim() || `Kandidat resmi dari ${INTER_OFFICIAL_NEWS_URL}`),
      sourceUrl: `https://www.inter.it${href}`,
      discoveredAt: "Baru dipindai",
      reviewStatus: title.length > 120 ? "needs-review" : "ready",
    });
  }

  return candidates.slice(0, 8);
}

export async function getInterOfficialIngestQueue(): Promise<NewsIngestCandidate[]> {
  try {
    const response = await fetch(INTER_OFFICIAL_NEWS_URL, {
      headers: {
        "User-Agent": "ICI-Cirebon-NewsBot/1.0 (+https://www.inter.it/en/news)",
      },
      next: {
        revalidate: 900,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    return parseInterOfficialLinks(html);
  } catch {
    return [];
  }
}
