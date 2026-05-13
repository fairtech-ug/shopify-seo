import clsx from "clsx";

export function ScoreCard({ label, score, hint }: { label: string; score: number; hint?: string }) {
  const color =
    score >= 85 ? "text-emerald-600 bg-emerald-50 border-emerald-200" :
    score >= 65 ? "text-amber-600 bg-amber-50 border-amber-200" :
    "text-red-600 bg-red-50 border-red-200";
  return (
    <div className={clsx("rounded-xl border p-5", color)}>
      <div className="text-xs uppercase tracking-wide opacity-70">{label}</div>
      <div className="text-4xl font-bold mt-1">{score}</div>
      {hint && <div className="text-xs opacity-70 mt-2">{hint}</div>}
    </div>
  );
}

export function MetricCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-3xl font-bold mt-1 text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}
