"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Project } from "@/data/projects";
import { hasLiveLink } from "@/lib/project-links";
import { projectHref, useProjectDialog } from "@/lib/project-dialog";
import ProjectDetailModal from "./ProjectDetailModal";
import ProjectLinkButton from "./ProjectLinkButton";
import StatusBadge, { distinctProjectType } from "./StatusBadge";

type ProjectCardVariant = "feature" | "showcase" | "compact" | "archive";

function primaryActionLabel(project: Project) {
  if (project.externalLabel) return project.externalLabel;
  if (hasLiveLink(project.demoUrl)) return "Öppna demo";
  return "Läs om projektet";
}

function ProjectCover({
  project,
  sizes,
}: {
  project: Project;
  sizes: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const screenshot = project.coverImage ?? project.gallery?.[0];

  return (
    <div className="project-card__cover">
      {!screenshot ? (
        <div className="project-card__fallback">Ingen bild tillgänglig</div>
      ) : imageFailed ? (
        <div className="project-card__fallback">Bilden kunde inte laddas</div>
      ) : (
        <Image
          src={screenshot.src}
          alt={screenshot.alt}
          fill
          sizes={sizes}
          quality={92}
          className="project-card__image"
          style={
            screenshot.coverPosition
              ? { objectPosition: screenshot.coverPosition }
              : undefined
          }
          onError={() => setImageFailed(true)}
        />
      )}
    </div>
  );
}

const COVER_SIZES: Record<ProjectCardVariant, string> = {
  feature: "(max-width: 1024px) 100vw, 58vw",
  showcase: "(max-width: 1024px) 100vw, 54vw",
  compact: "(max-width: 1024px) 100vw, 36vw",
  archive: "(max-width: 1024px) 100vw, 54vw",
};

export function ProjectCard({
  project,
  number,
  variant = "showcase",
  reverse = false,
  tone = "dark",
}: {
  project: Project;
  number: string;
  variant?: ProjectCardVariant;
  reverse?: boolean;
  tone?: "dark" | "cream";
}) {
  const { open: modalOpen, openDialog, closeDialog } = useProjectDialog(
    project.id,
  );

  useEffect(() => {
    const onOpenRequest = (event: Event) => {
      if ((event as CustomEvent<string>).detail === project.id) openDialog();
    };
    window.addEventListener("project-dialog:request-open", onOpenRequest);
    return () =>
      window.removeEventListener("project-dialog:request-open", onOpenRequest);
  }, [openDialog, project.id]);

  const hasGallery = Boolean(project.gallery?.length);
  const metaType = distinctProjectType(project.status, project.projectType);
  const demoIsLink = hasLiveLink(project.demoUrl);
  const canOpenDetails = hasGallery || demoIsLink;
  const isFeature = variant === "feature";
  const isCompact = variant === "compact";
  const isArchive = variant === "archive";
  const isCream = tone === "cream" && variant === "feature";

  const classes = [
    "project-card",
    `project-card--${variant}`,
    reverse ? "project-card--reverse" : "",
    isCream ? "project-card--cream" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <article className={classes}>
        <div className="project-card__media">
          {!isCompact && !isArchive && (
            <div className="project-card__media-bar">
              <span className="project-card__num-tag">{number}</span>
              {metaType && (
                <span className="project-card__media-type">{metaType}</span>
              )}
            </div>
          )}
          {canOpenDetails ? (
            <button
              type="button"
              onClick={openDialog}
              aria-label={`Läs om ${project.name}`}
              className="project-card__media-btn"
            >
              <ProjectCover project={project} sizes={COVER_SIZES[variant]} />
            </button>
          ) : (
            <div className="project-card__media-btn">
              <ProjectCover project={project} sizes={COVER_SIZES[variant]} />
            </div>
          )}
        </div>

        <div className="project-card__body">
          {isCompact ? (
            <div className="project-card__compact-top">
              <p className="project-card__number-big">
                {number}
                <span>Projekt</span>
              </p>
              <StatusBadge status={project.status} />
            </div>
          ) : isArchive ? (
            <div className="project-card__top">
              <p className="project-card__number-big">
                {number}
                <span>Tidigare</span>
              </p>
              <StatusBadge status={project.status} />
            </div>
          ) : (
            <div className="project-card__top">
              <StatusBadge status={project.status} onLight={isCream} />
            </div>
          )}

          <h3 className="project-card__title">{project.name}</h3>

          <p className="project-card__desc">{project.description}</p>

          {isFeature && (
            <dl className="project-card__facts">
              <div>
                <dt>Problem</dt>
                <dd>{project.problem}</dd>
              </div>
              <div>
                <dt>Lösning</dt>
                <dd>{project.solution}</dd>
              </div>
            </dl>
          )}

          <p className="project-card__note">{project.statusNote}</p>

          {(canOpenDetails || project.toolUrl || project.demoToolUrl) && (
            <div className="project-card__actions">
              {canOpenDetails && (
                <ProjectLinkButton
                  href={demoIsLink ? project.demoUrl : projectHref(project.id)}
                  label={primaryActionLabel(project)}
                  variant="primary"
                  onClick={demoIsLink ? undefined : openDialog}
                />
              )}
              {project.toolUrl && (
                <ProjectLinkButton
                  href={project.toolUrl}
                  label="Öppna verktyget"
                  variant="secondary"
                />
              )}
              {project.demoToolUrl && (
                <ProjectLinkButton
                  href={project.demoToolUrl}
                  label="Testa demon"
                  variant="secondary"
                />
              )}
              {project.githubUrl && hasLiveLink(project.githubUrl) && (
                <ProjectLinkButton
                  href={project.githubUrl}
                  label="GitHub"
                  variant="github"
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
