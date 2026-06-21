import type { ProjectAccent } from "@/data/projects";

export const accentStyles: Record<
  ProjectAccent,
  { line: string; border: string; glow: string }
> = {
  emerald: {
    line: "bg-emerald-500",
    border: "hover:border-emerald-500/25",
    glow: "hover:shadow-emerald-500/5",
  },
  indigo: {
    line: "bg-indigo-500",
    border: "hover:border-indigo-500/25",
    glow: "hover:shadow-indigo-500/5",
  },
  orange: {
    line: "bg-orange-500",
    border: "hover:border-orange-500/25",
    glow: "hover:shadow-orange-500/5",
  },
};
