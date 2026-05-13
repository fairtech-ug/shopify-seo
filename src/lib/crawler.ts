import * as cheerio from "cheerio";
import { config } from "./config";

function createLimiter(concurrency: number) {
  let active = 0;
  const queue: Array<() => void> = [];
  const next = () => {
    active--;
    const fn = queue.shift();
    if (fn) fn();
  };
  return <T>(fn: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      const run = () => {
        active++;
        fn().then(resolve, reject).finally(next);
      };
      if (active < concurrency) run();
      else queue.push(run);
    });
}
import type { CrawledPage, PageKind, PageMetrics } from "./types";

function classifyUrl(u: string): PageKind {
  const url = new URL(u);
  const p = url.pathname.toLowerCase();
  if (p === "/" || p === "") return "home";
  if (p.startsWith("/products/")) return "product";
  if (p.startsWith("/collections/")) return "collection";
  if (p.startsWith("/blogs/") && p.split("/").filter(Boolean).length >= 3) return "article";
  if (p.startsWith("/blogs/")) return "blog";
  if (p.startsWith("/pages/")) return "page";
  if (p.startsWith("/policies/") || /privacy|impressum|terms|datenschutz|agb/.test(p)) return "policy";
  return "other";
}

async function fetchWithTimeout(url: string): Promise<{ status: number; body: string; ms: number }> {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.crawl.timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": config.crawl.userAgent, "Accept": "text/html,*/*;q=0.8" },
      signal: controller.signal,
      redirect: "follow",
    });
    const body = await res.text();
    return { status: res.status, body, ms: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

export async function discoverUrls(siteUrl: string): Promise<string[]> {
  const origin = new URL(siteUrl).origin;
  const candidates = [
    `${origin}/sitemap.xml`,
    `${origin}/sitemap_index.xml`,
    `${origin}/sitemap_products_1.xml`,
    `${origin}/sitemap_collections_1.xml`,
    `${origin}/sitemap_pages_1.xml`,
  ];

  const urls = new Set<string>();
  urls.add(`${origin}/`);

  for (const sm of candidates) {
    try {
      const res = await fetchWithTimeout(sm);
      if (res.status !== 200) continue;
      const $ = cheerio.load(res.body, { xmlMode: true });
      const subSitemaps: string[] = [];
      $("sitemap > loc").each((_, el) => {
        subSitemaps.push($(el).text().trim());
      });
      for (const sub of subSitemaps) {
        try {
          const r = await fetchWithTimeout(sub);
          if (r.status !== 200) continue;
          const $$ = cheerio.load(r.body, { xmlMode: true });
          $$("url > loc").each((_, el) => {
            const u = $$(el).text().trim();
            if (u.startsWith(origin)) urls.add(u);
          });
        } catch {}
      }
      $("url > loc").each((_, el) => {
        const u = $(el).text().trim();
        if (u.startsWith(origin)) urls.add(u);
      });
    } catch {}
  }

  if (urls.size <= 1) {
    try {
      const res = await fetchWithTimeout(`${origin}/`);
      if (res.status === 200) {
        const $ = cheerio.load(res.body);
        $("a[href]").each((_, el) => {
          const href = $(el).attr("href");
          if (!href) return;
          try {
            const abs = new URL(href, origin).toString();
            if (abs.startsWith(origin) && !abs.includes("#") && !abs.match(/\.(jpg|png|webp|gif|pdf|zip)$/i)) {
              urls.add(abs.split("?")[0]);
            }
          } catch {}
        });
      }
    } catch {}
  }

  return Array.from(urls).slice(0, config.crawl.maxPages);
}

export async function crawlPage(url: string): Promise<CrawledPage> {
  const { status, body, ms } = await fetchWithTimeout(url);
  return {
    url,
    status,
    kind: classifyUrl(url),
    html: body,
    loadTimeMs: ms,
    contentLength: body.length,
    fetchedAt: new Date().toISOString(),
  };
}

export async function crawlSite(siteUrl: string, onProgress?: (done: number, total: number) => void): Promise<CrawledPage[]> {
  const urls = await discoverUrls(siteUrl);
  const limit = createLimiter(config.crawl.concurrency);
  let done = 0;
  const results = await Promise.all(
    urls.map((u) =>
      limit(async () => {
        try {
          const r = await crawlPage(u);
          done++;
          onProgress?.(done, urls.length);
          return r;
        } catch (e) {
          done++;
          onProgress?.(done, urls.length);
          return {
            url: u,
            status: 0,
            kind: classifyUrl(u),
            html: "",
            loadTimeMs: 0,
            contentLength: 0,
            fetchedAt: new Date().toISOString(),
          } as CrawledPage;
        }
      })
    )
  );
  return results;
}

export function extractMetrics(page: CrawledPage): PageMetrics {
  if (!page.html || page.status !== 200) {
    return emptyMetrics(page);
  }
  const $ = cheerio.load(page.html);
  const title = $("head > title").first().text().trim() || null;
  const metaDesc = $('meta[name="description"]').attr("content")?.trim() || null;
  const canonical = $('link[rel="canonical"]').attr("href")?.trim() || null;
  const robots = $('meta[name="robots"]').attr("content")?.trim() || null;
  const lang = $("html").attr("lang")?.trim() || null;
  const viewport = $('meta[name="viewport"]').attr("content")?.trim() || null;
  const ogTitle = $('meta[property="og:title"]').attr("content")?.trim() || null;
  const ogDescription = $('meta[property="og:description"]').attr("content")?.trim() || null;
  const ogImage = $('meta[property="og:image"]').attr("content")?.trim() || null;
  const twitterCard = $('meta[name="twitter:card"]').attr("content")?.trim() || null;

  const h1: string[] = [];
  const h2: string[] = [];
  $("h1").each((_, el) => {
    h1.push($(el).text().trim());
  });
  $("h2").each((_, el) => {
    h2.push($(el).text().trim());
  });

  $("script, style, noscript").remove();
  const text = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = text ? text.split(" ").length : 0;

  let imageCount = 0;
  let imagesMissingAlt = 0;
  $("img").each((_, el) => {
    imageCount++;
    const alt = $(el).attr("alt");
    if (!alt || alt.trim() === "") imagesMissingAlt++;
  });

  const origin = new URL(page.url).origin;
  let internal = 0;
  let external = 0;
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    try {
      const abs = new URL(href, page.url).toString();
      if (abs.startsWith(origin)) internal++;
      else external++;
    } catch {}
  });

  const jsonLdTypes: string[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).contents().text();
      const parsed = JSON.parse(raw);
      collectTypes(parsed, jsonLdTypes);
    } catch {}
  });
  const types = new Set(jsonLdTypes.map((t) => t.toLowerCase()));

  return {
    url: page.url,
    kind: page.kind,
    status: page.status,
    title,
    titleLength: title?.length ?? 0,
    metaDescription: metaDesc,
    metaDescriptionLength: metaDesc?.length ?? 0,
    canonical,
    robots,
    lang,
    viewport,
    ogTitle,
    ogDescription,
    ogImage,
    twitterCard,
    h1,
    h2,
    wordCount,
    imageCount,
    imagesMissingAlt,
    internalLinks: internal,
    externalLinks: external,
    jsonLdTypes,
    hasFaqSchema: types.has("faqpage"),
    hasProductSchema: types.has("product"),
    hasLocalBusinessSchema: types.has("localbusiness") || types.has("electronicsstore") || types.has("store"),
    hasBreadcrumbSchema: types.has("breadcrumblist"),
    hasOrganizationSchema: types.has("organization"),
    hasReviewSchema: types.has("review") || types.has("aggregaterating"),
    hasHttps: page.url.startsWith("https://"),
    loadTimeMs: page.loadTimeMs,
    contentLength: page.contentLength,
  };
}

function collectTypes(node: unknown, out: string[]) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const n of node) collectTypes(n, out);
    return;
  }
  if (typeof node === "object") {
    const obj = node as Record<string, unknown>;
    const t = obj["@type"];
    if (typeof t === "string") out.push(t);
    else if (Array.isArray(t)) t.forEach((x) => typeof x === "string" && out.push(x));
    if (Array.isArray(obj["@graph"])) collectTypes(obj["@graph"], out);
    for (const v of Object.values(obj)) {
      if (v && typeof v === "object") collectTypes(v, out);
    }
  }
}

function emptyMetrics(page: CrawledPage): PageMetrics {
  return {
    url: page.url,
    kind: page.kind,
    status: page.status,
    title: null,
    titleLength: 0,
    metaDescription: null,
    metaDescriptionLength: 0,
    canonical: null,
    robots: null,
    lang: null,
    viewport: null,
    ogTitle: null,
    ogDescription: null,
    ogImage: null,
    twitterCard: null,
    h1: [],
    h2: [],
    wordCount: 0,
    imageCount: 0,
    imagesMissingAlt: 0,
    internalLinks: 0,
    externalLinks: 0,
    jsonLdTypes: [],
    hasFaqSchema: false,
    hasProductSchema: false,
    hasLocalBusinessSchema: false,
    hasBreadcrumbSchema: false,
    hasOrganizationSchema: false,
    hasReviewSchema: false,
    hasHttps: page.url.startsWith("https://"),
    loadTimeMs: page.loadTimeMs,
    contentLength: page.contentLength,
  };
}
