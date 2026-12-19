import type { ProjectStatus } from "@/data/projects";

export function distinctProjectType(
  status: ProjectStatus,
  projectType?: string,
) {
  const type = projectType?.trim();
  if (!type) return null;
  const normalize = (value: string) =>
    value.toLocaleLowerCase("sv").replace(/[\s-]+/g, "");
  return normalize(type) === normalize(status) ? null : type;
}

export const statusLabels: Record<ProjectStatus, string> = {
  "Under utveckling": "Under utveckling",
  Demo: "Demo",
  "Webbdesign-demo": "Webbdesign-demo",
  Pausat: "Pausat",
  "Pausat · Tidigare projekt": "Pausat · Tidigare projekt",
  "Eget verktyg": "Eget verktyg",
};

const statusKeys: Record<ProjectStatus, string> = {
  "Under utveckling": "progress",
  Demo: "demo",
  "Webbdesign-demo": "webdesign",
  Pausat: "paused",
  "Pausat · Tidigare projekt": "paused",
  "Eget verktyg": "tool",
};

type StatusBadgeProps = {
  status: ProjectStatus;
  emphasized?: boolean;
  onLight?: boolean;
};

export default function StatusBadge({
  status,
  emphasized = false,
  onLight = false,
}: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-badge--${statusKeys[status]}${
        emphasized ? " status-badge--emph" : ""
      }${onLight ? " status-badge--light" : ""}`}
    >
      <span className="status-badge__dot" aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}
