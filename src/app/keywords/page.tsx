import { getLatestRankings, seedKeywords } from "@/lib/keywords";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function KeywordsPage() {
  seedKeywords();
  const rows = getLatestRankings();

  const grouped = rows.reduce<Record<string, typeof rows>>((acc, r) => {
    (acc[r.intent] ||= []).push(r);
    return acc;
  }, {});

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Keywords</h1>
          <p className="text-slate-500 mt-1">{rows.length} priorisierte Keywords für Konsolen-Reparatur</p>
        </div>
        <form action="/api/keywords/check" method="POST">
          <button className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Rankings prüfen
          </button>
        </form>
      </header>

      {(Object.keys(grouped) as Array<keyof typeof grouped>).map((intent) => (
        <section key={intent}>
          <h2 className="font-semibold text-slate-700 mb-2 capitalize">{intent}</h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-3">Keyword</th>
                  <th className="px-4 py-3 text-center">Priorität</th>
                  <th className="px-4 py-3">Ziel-URL</th>
                  <th className="px-4 py-3 text-right">Position</th>
                  <th className="px-4 py-3">Notiz</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grouped[intent].map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{r.term}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded bg-brand-50 text-brand-700 text-xs">P{r.priority}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{r.targetUrl || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {r.position == null ? <span className="text-slate-300">—</span> : (
                        <span className={r.position <= 3 ? "text-emerald-600 font-semibold" : r.position <= 10 ? "text-amber-600" : "text-slate-500"}>
                          #{r.position}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{r.notes || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <p className="text-xs text-slate-400">
        Ranking-Check nutzt DuckDuckGo HTML-SERP als Indikator (free, ungenau). Für Produktion: SerpAPI/Sistrix anbinden.
      </p>
    </div>
  );
}
