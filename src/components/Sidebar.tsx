import Link from "next/link";
import { Activity, AlertTriangle, FileSearch, Code2, Search, Gauge } from "lucide-react";

const items = [
  { href: "/", label: "Dashboard", icon: Activity },
  { href: "/audit", label: "Audit", icon: FileSearch },
  { href: "/issues", label: "Probleme", icon: AlertTriangle },
  { href: "/keywords", label: "Keywords", icon: Search },
  { href: "/pagespeed", label: "Core Web Vitals", icon: Gauge },
  { href: "/schema", label: "Schema-Generator", icon: Code2 },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-6 sticky top-0 h-screen">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-wider text-slate-500">SEO-Tool</div>
        <Link href="/" className="text-xl font-bold text-brand-700 leading-tight block">
          Konsolen-Reparatur
        </Link>
        <div className="text-xs text-slate-400 mt-1">konsolen-reparatur.de</div>
      </div>
      <nav className="space-y-1">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition"
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{it.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-10 text-[10px] text-slate-400 leading-snug">
        Audit-Daten werden lokal in SQLite gespeichert. Kein Daten-Versand an Dritte (außer Google PageSpeed, wenn aktiviert).
      </div>
    </aside>
  );
}
