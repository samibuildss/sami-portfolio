import type { ProjectStatus } from "@/data/projects";

export const statusLabels: Record<ProjectStatus, string> = {
  "Under utveckling": "Under utveckling",
  Demo: "Demo",
  "Webbdesign-demo": "Webbdesign-demo",
  Pausat: "Pausat",
  "Pausat · Tidigare projekt": "Pausat · Tidigare projekt",
  "Eget verktyg": "Eget verktyg",
};

const statusStyles: Record<ProjectStatus, string> = {
  "Under utveckling":
    "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
  Demo: "border-sky-500/30 bg-sky-500/12 text-sky-300",
  "Webbdesign-demo":
    "border-amber-500/30 bg-amber-500/12 text-amber-300",
  Pausat: "border-zinc-500/30 bg-zinc-500/12 text-zinc-300",
  "Pausat · Tidigare projekt":
    "border-zinc-500/30 bg-zinc-500/12 text-zinc-300",
  "Eget verktyg": "border-indigo-500/30 bg-indigo-500/12 text-indigo-300",
};

const emphasizedStyles: Record<ProjectStatus, string> = {
  "Under utveckling":
    "border-emerald-400/45 bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-500/20",
  Demo: "border-sky-400/45 bg-sky-500/18 text-sky-200",
  "Webbdesign-demo":
    "border-amber-400/45 bg-amber-500/18 text-amber-200",
  Pausat: "border-zinc-400/40 bg-zinc-500/15 text-zinc-200",
  "Pausat · Tidigare projekt":
    "border-zinc-400/40 bg-zinc-500/15 text-zinc-200",
  "Eget verktyg": "border-indigo-400/45 bg-indigo-500/18 text-indigo-200",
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
