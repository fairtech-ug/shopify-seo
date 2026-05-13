import { getLatestAudit } from "@/lib/audit";
import { config } from "@/lib/config";
import { MetricCard, ScoreCard } from "@/components/ScoreCard";
import RunAuditButton from "@/components/RunAuditButton";
import SeverityBadge from "@/components/SeverityBadge";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const audit = getLatestAudit();

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-1">SEO- & Conversion-Status für {config.siteUrl}</p>
          {audit && (
            <p className="text-xs text-slate-400 mt-1">
              Letzter Audit {formatDistanceToNow(new Date(audit.finishedAt), { addSuffix: true, locale: de })} · {audit.pagesAudited} Seiten
            </p>
          )}
        </div>
        <RunAuditButton siteUrl={config.siteUrl} />
      </header>

      {!audit ? (
        <div className="rounded-xl bg-white border border-dashed border-slate-300 p-12 text-center">
          <h2 className="text-xl font-semibold mb-2">Noch kein Audit vorhanden</h2>
          <p className="text-slate-500 mb-6">
            Starte deinen ersten Crawl. Das Tool besucht alle URLs aus der Sitemap, prüft 20+ SEO- und
            Conversion-Regeln und liefert eine priorisierte To-Do-Liste mit Copy-Paste-Snippets.
          </p>
          <RunAuditButton siteUrl={config.siteUrl} />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
            <ScoreCard label="Gesamt-Score" score={audit.overallScore} hint="0–100, höher ist besser" />
            <ScoreCard label="Meta" score={audit.scoreBreakdown.meta ?? 0} />
            <ScoreCard label="Content" score={audit.scoreBreakdown.content ?? 0} />
            <ScoreCard label="Schema" score={audit.scoreBreakdown.schema ?? 0} />
            <ScoreCard label="Technical" score={audit.scoreBreakdown.technical ?? 0} />
            <ScoreCard label="Conversion" score={audit.scoreBreakdown.conversion ?? 0} />
            <ScoreCard label="Performance" score={audit.scoreBreakdown.performance ?? 0} />
            <ScoreCard label="Interne Links" score={audit.scoreBreakdown.links ?? 0} />
          </section>

          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard label="Seiten" value={audit.pagesAudited} />
            <MetricCard label="Probleme gesamt" value={audit.issues.length} />
            <MetricCard
              label="Kritisch + Hoch"
              value={audit.issues.filter((i) => i.severity === "critical" || i.severity === "high").length}
              sub="Diese zuerst angehen"
            />
            <MetricCard
              label="Quick Wins"
              value={audit.issues.filter((i) => i.severity === "low").length}
              sub="Schnell zu beheben"
            />
          </section>

          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Top 10 Probleme nach Impact</h2>
              <Link href="/issues" className="text-sm text-brand-600 hover:text-brand-800">Alle ansehen →</Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {audit.issues.slice(0, 10).map((issue, idx) => (
                <li key={idx} className="p-5 hover:bg-slate-50">
                  <div className="flex items-start gap-3">
                    <SeverityBadge severity={issue.severity} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900">{issue.title}</div>
                      <div className="text-sm text-slate-500 mt-0.5 line-clamp-2">{issue.description}</div>
                      <div className="text-xs text-slate-400 mt-1 truncate">{issue.url}</div>
                      {issue.fixHint && (
                        <div className="text-xs mt-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded px-3 py-2">
                          <span className="font-semibold">Fix-Vorschlag: </span>{issue.fixHint}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
              {audit.issues.length === 0 && (
                <li className="p-12 text-center text-slate-500">Keine Probleme gefunden — Glückwunsch!</li>
              )}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
