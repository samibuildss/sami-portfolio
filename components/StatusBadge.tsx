import type { ProjectStatus } from "@/data/projects";

export const statusLabels: Record<ProjectStatus, string> = {
  "Aktiv utveckling": "Under utveckling",
  "Färdig prototyp": "Demo",
  "Färdig demo": "Demo",
  Demo: "Demo",
  Publicerad: "Live",
};

const statusStyles: Record<ProjectStatus, string> = {
  "Aktiv utveckling":
    "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
  "Färdig prototyp":
    "border-amber-500/30 bg-amber-500/12 text-amber-300",
  "Färdig demo": "border-blue-500/30 bg-blue-500/12 text-blue-300",
  Demo: "border-sky-500/30 bg-sky-500/12 text-sky-300",
  Publicerad: "border-indigo-500/30 bg-indigo-500/12 text-indigo-300",
};

const emphasizedStyles: Record<ProjectStatus, string> = {
  "Aktiv utveckling":
    "border-emerald-400/50 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/25",
  "Färdig prototyp":
    "border-amber-400/50 bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/25",
  "Färdig demo":
    "border-blue-400/50 bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/25",
  Demo: "border-sky-400/50 bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/25",
  Publicerad:
    "border-indigo-400/50 bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/25",
};

type StatusBadgeProps = {
  status: ProjectStatus;
  emphasized?: boolean;
};

export default function StatusBadge({
  status,
  emphasized = false,
}: StatusBadgeProps) {
  const styles = emphasized ? emphasizedStyles[status] : statusStyles[status];

  return (
    <span
      className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wide ${styles}`}
    >
      {statusLabels[status]}
    </span>
  );
}
