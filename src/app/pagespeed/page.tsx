import { config } from "@/lib/config";
import { getLatestAudit } from "@/lib/audit";
import { getLatestPageSpeed } from "@/lib/pagespeed";
import PageSpeedRunner from "@/components/PageSpeedRunner";

export const dynamic = "force-dynamic";

export default function PageSpeedPage() {
  const audit = getLatestAudit();
  const urls = audit
    ? Array.from(new Set([config.siteUrl, ...audit.pages.filter((p) => p.kind === "home" || p.kind === "product" || p.kind === "collection").slice(0, 10).map((p) => p.url)]))
    : [config.siteUrl];

  const rows = urls.map((u) => ({ url: u, mobile: getLatestPageSpeed(u, "mobile"), desktop: getLatestPageSpeed(u, "desktop") }));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Core Web Vitals</h1>
        <p className="text-slate-500 mt-1">Google PageSpeed Insights für die wichtigsten Seiten</p>
        {!config.pagespeedApiKey && (
          <p className="text-xs text-amber-600 mt-2">
            Kein PAGESPEED_API_KEY gesetzt — funktioniert trotzdem, hat aber niedriges Tageskontingent.
          </p>
        )}
      </header>

      <PageSpeedRunner urls={urls} />

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3 text-right">Mobile Perf</th>
              <th className="px-4 py-3 text-right">Mobile SEO</th>
              <th className="px-4 py-3 text-right">LCP</th>
              <th className="px-4 py-3 text-right">CLS</th>
              <th className="px-4 py-3 text-right">INP</th>
              <th className="px-4 py-3 text-right">Desktop Perf</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.url}>
                <td className="px-4 py-3 max-w-[260px] truncate">{new URL(r.url).pathname || "/"}</td>
                <td className={`px-4 py-3 text-right font-semibold ${score(r.mobile?.performance)}`}>{r.mobile?.performance ?? "—"}</td>
                <td className={`px-4 py-3 text-right ${score(r.mobile?.seo)}`}>{r.mobile?.seo ?? "—"}</td>
                <td className="px-4 py-3 text-right">{r.mobile?.lcpMs != null ? `${Math.round(r.mobile.lcpMs)} ms` : "—"}</td>
                <td className="px-4 py-3 text-right">{r.mobile?.cls != null ? r.mobile.cls.toFixed(3) : "—"}</td>
                <td className="px-4 py-3 text-right">{r.mobile?.inpMs != null ? `${Math.round(r.mobile.inpMs)} ms` : "—"}</td>
                <td className={`px-4 py-3 text-right font-semibold ${score(r.desktop?.performance)}`}>{r.desktop?.performance ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function score(s: number | null | undefined): string {
  if (s == null) return "text-slate-300";
  if (s >= 90) return "text-emerald-600";
  if (s >= 50) return "text-amber-600";
  return "text-red-600";
}
