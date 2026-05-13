import clsx from "clsx";
import type { IssueSeverity } from "@/lib/types";

const labels: Record<IssueSeverity, string> = {
  critical: "Kritisch",
  high: "Hoch",
  medium: "Mittel",
  low: "Niedrig",
  info: "Info",
};

const classes: Record<IssueSeverity, string> = {
  critical: "bg-red-100 text-red-700 border-red-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-sky-100 text-sky-700 border-sky-200",
  info: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  return (
    <span className={clsx("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border", classes[severity])}>
      {labels[severity]}
    </span>
  );
}
