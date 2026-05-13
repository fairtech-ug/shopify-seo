"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Gauge } from "lucide-react";

export default function PageSpeedRunner({ urls }: { urls: string[] }) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const router = useRouter();

  async function run() {
    setLoading(true);
    let i = 0;
    for (const url of urls) {
      setProgress(`(${++i}/${urls.length}) ${url}`);
      try {
        await fetch("/api/pagespeed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, strategy: "mobile" }),
        });
        await fetch("/api/pagespeed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, strategy: "desktop" }),
        });
      } catch {}
    }
    setProgress("Fertig.");
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={run}
        disabled={loading}
        className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 text-white px-4 py-2 rounded-lg text-sm font-medium"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />}
        PageSpeed messen ({urls.length} URLs)
      </button>
      <span className="text-xs text-slate-500">{progress}</span>
    </div>
  );
}
