import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config";

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  const dbDir = path.dirname(config.dbPath);
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  const db = new Database(config.dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  _db = db;
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_url TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT NOT NULL,
      pages_audited INTEGER NOT NULL,
      overall_score INTEGER NOT NULL,
      score_breakdown TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER NOT NULL,
      url TEXT NOT NULL,
      kind TEXT NOT NULL,
      status INTEGER NOT NULL,
      metrics_json TEXT NOT NULL,
      FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_pages_audit ON pages(audit_id);

    CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER NOT NULL,
      rule_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      category TEXT NOT NULL,
      url TEXT NOT NULL,
      evidence TEXT,
      fix_snippet TEXT,
      fix_hint TEXT,
      impact_score INTEGER NOT NULL,
      FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_issues_audit ON issues(audit_id);
    CREATE INDEX IF NOT EXISTS idx_issues_severity ON issues(severity);

    CREATE TABLE IF NOT EXISTS keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      term TEXT NOT NULL UNIQUE,
      intent TEXT NOT NULL DEFAULT 'transactional',
      priority INTEGER NOT NULL DEFAULT 3,
      target_url TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS keyword_rankings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword_id INTEGER NOT NULL,
      position INTEGER,
      url TEXT,
      checked_at TEXT NOT NULL,
      FOREIGN KEY (keyword_id) REFERENCES keywords(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pagespeed_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      strategy TEXT NOT NULL,
      performance INTEGER,
      seo INTEGER,
      accessibility INTEGER,
      best_practices INTEGER,
      lcp_ms INTEGER,
      cls REAL,
      inp_ms INTEGER,
      tbt_ms INTEGER,
      fcp_ms INTEGER,
      ttfb_ms INTEGER,
      checked_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ps_url ON pagespeed_results(url, strategy);
  `);
}

export interface SavedAudit {
  id: number;
  siteUrl: string;
  startedAt: string;
  finishedAt: string;
  pagesAudited: number;
  overallScore: number;
  scoreBreakdown: Record<string, number>;
}
