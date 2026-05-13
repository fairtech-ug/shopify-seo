import { getLatestAudit } from "@/lib/audit";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AuditPage() {
  const audit = getLatestAudit();
  if (!audit) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Audit-Übersicht</h1>
        <p className="text-slate-500">
          Noch kein Audit. Starte einen vom <Link href="/" className="text-brand-600">Dashboard</Link>.
        </p>
      </div>
    );
  }

  const pagesByKind = audit.pages.reduce<Record<string, typeof audit.pages>>((acc, p) => {
    (acc[p.kind] ||= []).push(p);
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Audit-Übersicht</h1>
        <p className="text-slate-500 mt-1">{audit.pagesAudited} Seiten gecrawlt</p>
      </header>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">Typ</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Titel</th>
              <th className="px-4 py-3 text-right">Wörter</th>
              <th className="px-4 py-3 text-right">H1</th>
              <th className="px-4 py-3 text-right">Alt fehlt</th>
              <th className="px-4 py-3">Schema</th>
              <th className="px-4 py-3 text-right">TTFB</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {audit.pages.map((p) => (
              <tr key={p.url} className="hover:bg-slate-50">
                <td className="px-4 py-3 max-w-[260px] truncate">
                  <a href={p.url} target="_blank" rel="noopener" className="text-brand-600 hover:underline">
                    {new URL(p.url).pathname}
                  </a>
                </td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs">{p.kind}</span></td>
                <td className="px-4 py-3">
                  <span className={p.status === 200 ? "text-emerald-600" : "text-red-600"}>{p.status}</span>
                </td>
                <td className="px-4 py-3 max-w-[220px] truncate" title={p.title ?? ""}>{p.title || <span className="text-red-500">—</span>}</td>
                <td className="px-4 py-3 text-right">{p.wordCount}</td>
                <td className="px-4 py-3 text-right">{p.h1.length}</td>
                <td className="px-4 py-3 text-right">{p.imagesMissingAlt > 0 ? <span className="text-amber-600">{p.imagesMissingAlt}</span> : 0}</td>
                <td className="px-4 py-3 text-xs">
                  <div className="flex flex-wrap gap-1">
                    {p.hasProductSchema && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded">Product</span>}
                    {p.hasReviewSchema && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded">Review</span>}
                    {p.hasFaqSchema && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded">FAQ</span>}
                    {p.hasLocalBusinessSchema && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded">LocalBiz</span>}
                    {p.hasBreadcrumbSchema && <span className="bg-emerald-100 text-emerald-700 px-1.5 rounded">Breadcrumb</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-xs">{p.loadTimeMs} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
