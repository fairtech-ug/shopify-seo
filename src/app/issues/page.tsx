import { getLatestAudit } from "@/lib/audit";
import SeverityBadge from "@/components/SeverityBadge";
import Link from "next/link";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  meta: "Meta",
  content: "Content",
  schema: "Schema",
  links: "Links",
  performance: "Performance",
  conversion: "Conversion",
  technical: "Technisch",
};

export default function IssuesPage({ searchParams }: { searchParams: { severity?: string; category?: string } }) {
  const audit = getLatestAudit();
  if (!audit) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Probleme</h1>
        <p className="text-slate-500">Noch kein Audit. Starte einen vom <Link className="text-brand-600" href="/">Dashboard</Link> aus.</p>
      </div>
    );
  }

  let issues = audit.issues;
  if (searchParams.severity) issues = issues.filter((i) => i.severity === searchParams.severity);
  if (searchParams.category) issues = issues.filter((i) => i.category === searchParams.category);

  const categories = Array.from(new Set(audit.issues.map((i) => i.category)));
  const severities = ["critical", "high", "medium", "low", "info"] as const;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Probleme</h1>
        <p className="text-slate-500 mt-1">
          {issues.length} von {audit.issues.length} Problemen — sortiert nach Impact (was am meisten bringt, zuerst)
        </p>
      </header>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/issues" className="px-3 py-1 rounded-full bg-white border border-slate-300 hover:bg-slate-100">Alle</Link>
        {severities.map((s) => (
          <Link key={s} href={`/issues?severity=${s}`} className="px-3 py-1 rounded-full bg-white border border-slate-300 hover:bg-slate-100">
            {s}
          </Link>
        ))}
        <span className="text-slate-400 mx-2">|</span>
        {categories.map((c) => (
          <Link key={c} href={`/issues?category=${c}`} className="px-3 py-1 rounded-full bg-white border border-slate-300 hover:bg-slate-100">
            {CATEGORY_LABELS[c] || c}
          </Link>
        ))}
      </div>

      <ul className="space-y-3">
        {issues.map((issue, idx) => (
          <li key={idx} className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <SeverityBadge severity={issue.severity} />
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {CATEGORY_LABELS[issue.category] || issue.category}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-900">{issue.title}</div>
                <p className="text-sm text-slate-600 mt-1">{issue.description}</p>
                <a href={issue.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-600 hover:underline mt-1 inline-block truncate max-w-full">
                  {issue.url}
                </a>
                {issue.evidence && (
                  <pre className="text-xs bg-slate-50 border border-slate-200 rounded px-3 py-2 mt-2 whitespace-pre-wrap break-words">
                    {issue.evidence}
                  </pre>
                )}
                {issue.fixHint && (
                  <div className="text-xs mt-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded px-3 py-2">
                    <span className="font-semibold">Fix: </span>{issue.fixHint}
                  </div>
                )}
                {issue.fixSnippet && (
                  <pre className="text-xs bg-slate-900 text-slate-100 rounded px-3 py-3 mt-2 overflow-auto">
                    <code>{issue.fixSnippet}</code>
                  </pre>
                )}
              </div>
            </div>
          </li>
        ))}
        {issues.length === 0 && (
          <li className="text-center text-slate-500 py-12">Keine Probleme mit diesem Filter.</li>
        )}
      </ul>
    </div>
  );
}
