import { crawlSite, extractMetrics } from "../crawler";
import { getDb } from "../db";
import type { AuditResult, Issue, PageMetrics } from "../types";
import { computeScore, runRules } from "./rules";

export async function runAudit(siteUrl: string, onProgress?: (msg: string, done: number, total: number) => void): Promise<AuditResult> {
  const startedAt = new Date().toISOString();
  onProgress?.("Crawl gestartet", 0, 1);
  const pages = await crawlSite(siteUrl, (d, t) => onProgress?.("Crawling", d, t));
  onProgress?.("Metriken extrahieren", 0, pages.length);
  const metrics: PageMetrics[] = pages.map((p, i) => {
    onProgress?.("Metriken", i + 1, pages.length);
    return extractMetrics(p);
  });
  onProgress?.("Regeln anwenden", 0, 1);
  const issues = runRules(metrics);
  const { overall, breakdown } = computeScore(metrics, issues);
  const finishedAt = new Date().toISOString();

  const result: AuditResult = {
    siteUrl,
    startedAt,
    finishedAt,
    pagesAudited: pages.length,
    overallScore: overall,
    scoreBreakdown: breakdown,
    issues: issues.sort((a, b) => b.impactScore - a.impactScore),
    pages: metrics,
  };

  saveAudit(result);
  return result;
}

export function saveAudit(r: AuditResult): number {
  const db = getDb();
  const insertAudit = db.prepare(
    `INSERT INTO audits (site_url, started_at, finished_at, pages_audited, overall_score, score_breakdown) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertPage = db.prepare(
    `INSERT INTO pages (audit_id, url, kind, status, metrics_json) VALUES (?, ?, ?, ?, ?)`
  );
  const insertIssue = db.prepare(
    `INSERT INTO issues (audit_id, rule_id, title, description, severity, category, url, evidence, fix_snippet, fix_hint, impact_score)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const tx = db.transaction(() => {
    const info = insertAudit.run(
      r.siteUrl,
      r.startedAt,
      r.finishedAt,
      r.pagesAudited,
      r.overallScore,
      JSON.stringify(r.scoreBreakdown)
    );
    const auditId = Number(info.lastInsertRowid);
    for (const p of r.pages) {
      insertPage.run(auditId, p.url, p.kind, p.status, JSON.stringify(p));
    }
    for (const i of r.issues) {
      insertIssue.run(
        auditId,
        i.ruleId,
        i.title,
        i.description,
        i.severity,
        i.category,
        i.url,
        i.evidence ?? null,
        i.fixSnippet ?? null,
        i.fixHint ?? null,
        i.impactScore
      );
    }
    return auditId;
  });
  return tx();
}

export function getLatestAudit(): AuditResult | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM audits ORDER BY id DESC LIMIT 1`).get() as
    | { id: number; site_url: string; started_at: string; finished_at: string; pages_audited: number; overall_score: number; score_breakdown: string }
    | undefined;
  if (!row) return null;
  const pages = (db.prepare(`SELECT metrics_json FROM pages WHERE audit_id = ?`).all(row.id) as { metrics_json: string }[]).map((p) => JSON.parse(p.metrics_json) as PageMetrics);
  const issues = db.prepare(`SELECT * FROM issues WHERE audit_id = ? ORDER BY impact_score DESC`).all(row.id) as Array<{
    rule_id: string;
    title: string;
    description: string;
    severity: Issue["severity"];
    category: Issue["category"];
    url: string;
    evidence: string | null;
    fix_snippet: string | null;
    fix_hint: string | null;
    impact_score: number;
  }>;
  return {
    siteUrl: row.site_url,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    pagesAudited: row.pages_audited,
    overallScore: row.overall_score,
    scoreBreakdown: JSON.parse(row.score_breakdown),
    pages,
    issues: issues.map((i) => ({
      ruleId: i.rule_id,
      title: i.title,
      description: i.description,
      severity: i.severity,
      category: i.category,
      url: i.url,
      evidence: i.evidence ?? undefined,
      fixSnippet: i.fix_snippet ?? undefined,
      fixHint: i.fix_hint ?? undefined,
      impactScore: i.impact_score,
    })),
  };
}
