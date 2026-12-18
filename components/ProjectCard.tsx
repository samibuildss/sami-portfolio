"use client";

import type { Project } from "@/data/projects";
import { hasLiveLink } from "@/lib/project-links";
import { projectHref, useProjectDialog } from "@/lib/project-dialog";
import ProjectDetailModal from "./ProjectDetailModal";
import ProjectImage from "./ProjectImage";
import ProjectLinkButton from "./ProjectLinkButton";
import StatusBadge from "./StatusBadge";

function primaryActionLabel(project: Project) {
  if (project.externalLabel) return project.externalLabel;
  if (hasLiveLink(project.demoUrl)) return "Öppna";
  return "Läs om projektet";
}

export function ProjectCard({
  project,
  emphasized = false,
}: {
  project: Project;
  emphasized?: boolean;
}) {
  const { open: modalOpen, openDialog, closeDialog } = useProjectDialog(
    project.id,
  );
  const hasGallery = Boolean(project.gallery?.length);
  const demoIsLink = hasLiveLink(project.demoUrl);
  const canOpenDetails = hasGallery || demoIsLink;

  const openDetails = openDialog;

  return (
    <>
      <article
        className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.03] card-hover ${
          emphasized
            ? "border-indigo-500/20 ring-1 ring-indigo-500/10"
            : "border-white/[0.08]"
        }`}
      >
        <div className="relative p-3">
          <ProjectImage project={project} height="card" />
          {canOpenDetails && (
            <button
              type="button"
              onClick={openDetails}
              aria-label={`Öppna ${project.name}`}
              className="absolute inset-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080c]"
            />
          )}
        </div>

        <div className="flex flex-1 flex-col px-4 pb-5 pt-1 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
          </div>

          <h3 className="mt-3 text-lg font-bold tracking-tight text-white">
            {project.name}
          </h3>

          <dl className="mt-3 flex-1 space-y-3 text-sm leading-relaxed">
            <div>
              <dt className="field-label">Problem</dt>
              <dd className="mt-0.5 text-zinc-300">{project.problem}</dd>
            </div>
            <div>
              <dt className="field-label">Lösning</dt>
              <dd className="mt-0.5 text-zinc-300">{project.solution}</dd>
            </div>
          </dl>

          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            {project.statusNote}
          </p>

          {canOpenDetails && (
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <ProjectLinkButton
                href={
                  demoIsLink ? project.demoUrl : projectHref(project.id)
                }
                label={primaryActionLabel(project)}
                variant="primary"
                onClick={demoIsLink ? undefined : openDetails}
                className="!min-h-[44px] !py-2.5 text-sm"
              />
              {project.githubUrl && hasLiveLink(project.githubUrl) && (
                <ProjectLinkButton
                  href={project.githubUrl}
                  label="GitHub"
                  variant="github"
                  className="!min-h-[44px] !py-2.5 text-sm"
                />
              )}
            </div>
          )}
        </div>
      </article>

      {hasGallery && (
        <ProjectDetailModal
          project={project}
          isOpen={modalOpen}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
