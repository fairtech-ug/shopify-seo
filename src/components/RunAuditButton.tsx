"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Play } from "lucide-react";

export default function RunAuditButton({ siteUrl }: { siteUrl: string }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>("");
  const router = useRouter();

  async function run() {
    setLoading(true);
    setStatus("Crawl läuft… kann 30–90 Sekunden dauern.");
    try {
      const res = await fetch("/api/audit/run", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit fehlgeschlagen");
      setStatus(`Fertig: ${data.pagesAudited} Seiten · Score ${data.overallScore}`);
      router.refresh();
    } catch (e) {
      setStatus(`Fehler: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={run}
        disabled={loading}
        className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 text-white px-5 py-2.5 rounded-lg font-medium shadow"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
        Audit jetzt starten
      </button>
      <span className="text-sm text-slate-600">{status || `Ziel: ${siteUrl}`}</span>
    </div>
  );
}
