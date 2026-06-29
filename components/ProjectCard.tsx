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

function hasValidUrl(url?: string) {
  return Boolean(url && url !== "#");
}

function TechTags({ tech, compact = false }: { tech: string[]; compact?: boolean }) {
  const visible = compact ? tech.slice(0, 4) : tech;

  return (
    <div>
      <p className="field-label">Teknik</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {visible.map((item) => (
          <span key={item} className="tech-tag">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function ProjectField({
  label,
  text,
  clamp = false,
}: {
  label: string;
  text: string;
  clamp?: boolean;
}) {
  return (
    <div className="max-w-prose">
      <p className="field-label">{label}</p>
      <p
        className={`project-body mt-2 text-sm sm:text-base ${
          clamp ? "line-clamp-2" : ""
        }`}
      >
        {text}
      </p>
    </div>
  );
}

function ProjectActions({
  project,
  onOpenProject,
  compact = false,
}: {
  project: Project;
  onOpenProject: () => void;
  compact?: boolean;
}) {
  const demoIsLink = hasValidUrl(project.demoUrl);
  const hasGithub = hasValidUrl(project.githubUrl);

  return (
    <div
      className={`flex flex-col gap-2.5 sm:flex-row sm:flex-wrap ${
        compact ? "" : "sm:gap-3"
      }`}
    >
      <ProjectLinkButton
        href={demoIsLink ? project.demoUrl : undefined}
        label="Live Demo"
        variant="primary"
        onClick={demoIsLink ? undefined : onOpenProject}
        prominent={!compact}
        className={compact ? "!min-h-[44px] !py-2.5 text-sm" : ""}
      />
      {hasGithub && (
        <ProjectLinkButton
          href={project.githubUrl}
          label="GitHub"
          variant="github"
          className={compact ? "!min-h-[44px] !py-2.5 text-sm" : ""}
        />
      )}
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
  const isPrimary = size === "primary";

  return (
    <div className="relative flex flex-1 flex-col p-5 sm:p-7 lg:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {project.isFlagship && (
          <span className="flagship-badge">Flaggskeppsprojekt</span>
        )}
        {project.projectType && (
          <span className="project-type-label">{project.projectType}</span>
        )}
        <StatusBadge status={project.status} emphasized={isPrimary} />
      </div>

      <h3
        className={`font-bold tracking-tight text-white ${
          isPrimary
            ? "text-2xl sm:text-3xl lg:text-[2.35rem] lg:leading-tight"
            : "text-xl sm:text-2xl lg:text-[1.65rem] lg:leading-snug"
        }`}
      >
        {project.name}
      </h3>

      <p className="project-body mt-4 text-sm sm:text-base">{project.description}</p>

      {isPrimary && project.highlights && (
        <div className="mt-5 flex flex-wrap gap-2">
          {project.highlights.map((item) => (
            <span key={item} className="highlight-tag">
              {item}
            </span>
          ))}
        </div>
      )}

      {isPrimary && project.features && (
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {project.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-sm text-zinc-300"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              {feature}
            </li>
          ))}
        </ul>
      )}

      <div className={`space-y-5 ${isPrimary ? "mt-6" : "mt-5"}`}>
        {project.problem && (
          <ProjectField label="Problem" text={project.problem} />
        )}
        {project.solution && (
          <ProjectField label="Lösning" text={project.solution} />
        )}
        {project.result && (
          <ProjectField label="Resultat" text={project.result} />
        )}
      </div>

      <div className="mt-6">
        <TechTags tech={project.tech} />
      </div>

      <div className="mt-auto pt-7">
        <ProjectActions project={project} onOpenProject={onOpenProject} />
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
  const isPrimary = size === "primary";

  const borderClass = isPrimary
    ? "flagship-card border-emerald-500/25 shadow-xl shadow-emerald-500/[0.08] ring-1 ring-emerald-500/15"
    : `border-white/[0.08] shadow-md shadow-black/20 ${accent.border} ${accent.glow}`;

  return (
    <>
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.04] card-hover ${borderClass}`}
      >
        {isPrimary && (
          <div
            className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-emerald-500/10 via-transparent to-indigo-500/10 opacity-80"
            aria-hidden="true"
          />
        )}

        <div
          className={
            isPrimary
              ? "relative grid flex-1 lg:grid-cols-[1.2fr_0.8fr]"
              : "relative flex flex-1 flex-col"
          }
        >
          <div className={isPrimary ? "p-3 sm:p-4 lg:p-5" : "p-3 sm:p-4"}>
            <ProjectImage
              project={project}
              height={isPrimary ? "flagship" : "lg"}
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
          <div className="flex flex-wrap items-center gap-2">
            {project.projectType && (
              <span className="project-type-label">{project.projectType}</span>
            )}
            <StatusBadge status={project.status} />
          </div>

          <h3 className="mt-3 text-base font-bold tracking-tight text-white sm:text-lg">
            {project.name}
          </h3>

          <div className="mt-4 space-y-3">
            {project.problem && (
              <ProjectField label="Problem" text={project.problem} clamp />
            )}
            {project.solution && (
              <ProjectField label="Lösning" text={project.solution} clamp />
            )}
            {project.result && (
              <ProjectField label="Resultat" text={project.result} clamp />
            )}
          </div>

          <div className="mt-4">
            <TechTags tech={project.tech} compact />
          </div>

          <div className="mt-auto pt-5">
            <ProjectActions
              project={project}
              onOpenProject={() => setModalOpen(true)}
              compact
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
