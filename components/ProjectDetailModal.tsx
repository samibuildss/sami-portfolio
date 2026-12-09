"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/data/projects";
import { useIsClient } from "@/lib/use-is-client";
import ImageLightbox from "./ImageLightbox";
import ProjectScreenshotGallery from "./ProjectScreenshotGallery";
import StatusBadge from "./StatusBadge";

type ProjectDetailModalProps = {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ProjectDetailModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailModalProps) {
  const isClient = useIsClient();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const lightboxOpenRef = useRef(false);

  useEffect(() => {
    lightboxOpenRef.current = lightboxIndex !== null;
  }, [lightboxIndex]);

  const handleClose = useCallback(() => {
    setLightboxIndex(null);
    onClose();
  }, [onClose]);

  const gallery = project.gallery ?? [];

  useEffect(() => {
    if (!isOpen) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;

    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      // The lightbox has its own Escape and arrow handling.
      if (lightboxOpenRef.current) return;

      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== "Tab") return;

      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;

      const focusable = Array.from(nodes).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      window.removeEventListener("keydown", onKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, [handleClose, isOpen]);

  if (!isOpen || !isClient) {
    return null;
  }

  return createPortal(
    <>
      <div className="modal-overlay" onClick={handleClose} role="presentation">
        <div
          ref={panelRef}
          className="modal-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="modal-header">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={project.status} />
                  {project.projectType && (
                    <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                      {project.projectType}
                    </span>
                  )}
                </div>
                <h2
                  id="project-detail-title"
                  className="mt-2.5 text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  {project.name}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                className="modal-close flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#14141c] text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                aria-label="Stäng projektvyn"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </header>

          <div className="modal-body">
            <p className="project-body max-w-2xl text-sm sm:text-base">
              {project.longDescription ?? project.description}
            </p>

            {project.features && project.features.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold tracking-[0.08em] text-zinc-500 uppercase">
                  Det här gör den
                </h3>
                <ul className="mt-2.5 space-y-1.5">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2 text-sm leading-relaxed text-zinc-300"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.tech && project.tech.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.tech.map((item) => (
                  <span key={item} className="tech-tag">
                    {item}
                  </span>
                ))}
              </div>
            )}

            {gallery.length > 0 && (
              <div className="mt-6">
                <ProjectScreenshotGallery
                  gallery={gallery}
                  onImageClick={setLightboxIndex}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {lightboxIndex !== null && (
        <ImageLightbox
          gallery={gallery}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </>,
    document.body,
  );
}
