"use client";

import { useState } from "react";
import type { Project } from "@/data/projects";
import { accentStyles } from "@/lib/project-styles";
import ProjectDetailModal from "./ProjectDetailModal";
import ProjectImage from "./ProjectImage";
import ProjectLinkButton from "./ProjectLinkButton";
import StatusBadge from "./StatusBadge";

type ProjectCardProps = {
  project: Project;
  size?: "primary" | "featured";
};

function ProjectTags({ tags }: { tags: string[] }) {
  const visibleTags = tags.slice(0, 4);

  return (
    <div className="flex flex-wrap gap-2">
      {visibleTags.map((tag) => (
        <span
          key={tag}
          className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-400"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function CaseStudyContent({
  project,
  onOpenProject,
  size,
}: {
  project: Project;
  onOpenProject: () => void;
  size: "primary" | "featured";
}) {
  const accent = project.accent ? accentStyles[project.accent] : accentStyles.indigo;

  return (
    <div className="relative flex flex-1 flex-col p-5 sm:p-7 lg:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {project.projectType && (
          <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            {project.projectType}
          </span>
        )}
        <span className="hidden text-zinc-700 sm:inline" aria-hidden="true">
          ·
        </span>
        <StatusBadge
          status={project.status}
          emphasized={size === "primary"}
        />
      </div>

      <h3
        className={`font-bold tracking-tight text-white ${
          size === "primary"
            ? "text-2xl sm:text-3xl lg:text-[2.25rem] lg:leading-tight"
            : "text-xl sm:text-2xl lg:text-[1.65rem] lg:leading-snug"
        }`}
      >
        {project.name}
      </h3>

      {project.problem && (
        <div className="mt-6 max-w-prose">
          <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Utmaning
          </p>
          <p className="project-body mt-2 text-sm sm:text-base">
            {project.problem}
          </p>
        </div>
      )}

      {project.solution && (
        <div className="mt-5 max-w-prose">
          <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Lösning
          </p>
          <p className="project-body mt-2 text-sm sm:text-base">
            {project.solution}
          </p>
        </div>
      )}

      {project.role && (
        <p className="mt-5 text-xs text-zinc-500">
          Roll: {project.role}
        </p>
      )}

      <div className="mt-6">
        <ProjectTags tags={project.tags} />
      </div>

      <div className="mt-auto pt-7">
        <ProjectLinkButton
          label="Visa projekt"
          variant="primary"
          onClick={onOpenProject}
          prominent
        />
      </div>

      <div
        className={`absolute top-0 left-0 h-full w-1 ${accent.line} opacity-80`}
        aria-hidden="true"
      />
    </div>
  );
}

export function CaseStudyCard({
  project,
  size = "featured",
}: ProjectCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const hasGallery = Boolean(project.gallery?.length);
  const accent = project.accent ? accentStyles[project.accent] : accentStyles.indigo;

  const borderClass =
    size === "primary"
      ? "border-emerald-500/20 shadow-lg shadow-emerald-500/[0.06] ring-1 ring-emerald-500/10"
      : `border-white/[0.08] shadow-md shadow-black/20 ${accent.border} ${accent.glow}`;

  return (
    <>
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.04] card-hover ${borderClass}`}
      >
        <div
          className={
            size === "primary"
              ? "grid flex-1 lg:grid-cols-[1.15fr_0.85fr]"
              : "flex flex-1 flex-col"
          }
        >
          <div className={size === "primary" ? "p-3 sm:p-4 lg:p-5" : "p-3 sm:p-4"}>
            <ProjectImage
              project={project}
              height={size === "primary" ? "xl" : "lg"}
            />
          </div>

          {hasGallery && (
            <CaseStudyContent
              project={project}
              size={size}
              onOpenProject={() => setModalOpen(true)}
            />
          )}
        </div>
      </article>

      {hasGallery && (
        <ProjectDetailModal
          project={project}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

export function CompactProjectCard({ project }: { project: Project }) {
  const [modalOpen, setModalOpen] = useState(false);
  const hasGallery = Boolean(project.gallery?.length);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04] shadow-sm shadow-black/10 card-hover">
        <div className="p-3">
          <ProjectImage project={project} height="compact" />
        </div>

        <div className="flex flex-1 flex-col px-4 pb-5 sm:px-5">
          <StatusBadge status={project.status} />

          {project.projectType && (
            <p className="mt-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              {project.projectType}
            </p>
          )}

          <h3 className="mt-2 text-base font-bold tracking-tight text-white sm:text-lg">
            {project.name}
          </h3>

          <p className="project-body mt-2 line-clamp-3 flex-1 text-sm">
            {project.description}
          </p>

          <div className="mt-auto pt-5">
            <ProjectLinkButton
              label="Visa app"
              variant="secondary"
              onClick={() => setModalOpen(true)}
            />
          </div>
        </div>
      </article>

      {hasGallery && (
        <ProjectDetailModal
          project={project}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

export const PrimaryProjectCard = ({
  project,
}: {
  project: Project;
}) => <CaseStudyCard project={project} size="primary" />;

export const FeaturedProjectCard = ({
  project,
}: {
  project: Project;
}) => <CaseStudyCard project={project} size="featured" />;
