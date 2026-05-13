import { config } from "./config";
import { getDb } from "./db";

export interface PageSpeedResult {
  url: string;
  strategy: "mobile" | "desktop";
  performance: number | null;
  seo: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  lcpMs: number | null;
  cls: number | null;
  inpMs: number | null;
  tbtMs: number | null;
  fcpMs: number | null;
  ttfbMs: number | null;
  checkedAt: string;
}

export async function runPageSpeed(url: string, strategy: "mobile" | "desktop" = "mobile"): Promise<PageSpeedResult> {
  const params = new URLSearchParams({
    url,
    strategy,
    category: "performance",
  });
  params.append("category", "seo");
  params.append("category", "accessibility");
  params.append("category", "best-practices");
  if (config.pagespeedApiKey) params.set("key", config.pagespeedApiKey);

  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`;
  const res = await fetch(apiUrl);
  if (!res.ok) {
    throw new Error(`PageSpeed API ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as any;
  const lighthouse = data.lighthouseResult || {};
  const cats = lighthouse.categories || {};
  const audits = lighthouse.audits || {};

  const result: PageSpeedResult = {
    url,
    strategy,
    performance: numScore(cats.performance?.score),
    seo: numScore(cats.seo?.score),
    accessibility: numScore(cats.accessibility?.score),
    bestPractices: numScore(cats["best-practices"]?.score),
    lcpMs: audits["largest-contentful-paint"]?.numericValue ?? null,
    cls: audits["cumulative-layout-shift"]?.numericValue ?? null,
    inpMs: audits["interaction-to-next-paint"]?.numericValue ?? null,
    tbtMs: audits["total-blocking-time"]?.numericValue ?? null,
    fcpMs: audits["first-contentful-paint"]?.numericValue ?? null,
    ttfbMs: audits["server-response-time"]?.numericValue ?? null,
    checkedAt: new Date().toISOString(),
  };

  savePageSpeed(result);
  return result;
}

function numScore(s: number | null | undefined): number | null {
  if (s == null) return null;
  return Math.round(s * 100);
}

function savePageSpeed(r: PageSpeedResult) {
  const db = getDb();
  db.prepare(
    `INSERT INTO pagespeed_results (url, strategy, performance, seo, accessibility, best_practices, lcp_ms, cls, inp_ms, tbt_ms, fcp_ms, ttfb_ms, checked_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    r.url,
    r.strategy,
    r.performance,
    r.seo,
    r.accessibility,
    r.bestPractices,
    r.lcpMs,
    r.cls,
    r.inpMs,
    r.tbtMs,
    r.fcpMs,
    r.ttfbMs,
    r.checkedAt
  );
}

export function getLatestPageSpeed(url: string, strategy: "mobile" | "desktop" = "mobile"): PageSpeedResult | null {
  const db = getDb();
  const row = db.prepare(
    `SELECT * FROM pagespeed_results WHERE url = ? AND strategy = ? ORDER BY id DESC LIMIT 1`
  ).get(url, strategy) as any;
  if (!row) return null;
  return {
    url: row.url,
    strategy: row.strategy,
    performance: row.performance,
    seo: row.seo,
    accessibility: row.accessibility,
    bestPractices: row.best_practices,
    lcpMs: row.lcp_ms,
    cls: row.cls,
    inpMs: row.inp_ms,
    tbtMs: row.tbt_ms,
    fcpMs: row.fcp_ms,
    ttfbMs: row.ttfb_ms,
    checkedAt: row.checked_at,
  };
}
