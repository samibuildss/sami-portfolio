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

export default function ProjectDetailModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailModalProps) {
  const isClient = useIsClient();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryFocusIndex, setGalleryFocusIndex] = useState(0);
  const galleryRefs = useRef<(HTMLElement | null)[]>([]);

  const handleClose = useCallback(() => {
    setLightboxIndex(null);
    setGalleryFocusIndex(0);
    onClose();
  }, [onClose]);

  const gallery = project.gallery ?? [];

  const scrollToGalleryItem = useCallback((index: number) => {
    galleryRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (lightboxIndex !== null) return;

      if (event.key === "Escape") {
        handleClose();
        return;
      }

      if (gallery.length < 2) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        const nextIndex = Math.max(0, galleryFocusIndex - 1);
        setGalleryFocusIndex(nextIndex);
        scrollToGalleryItem(nextIndex);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextIndex = Math.min(gallery.length - 1, galleryFocusIndex + 1);
        setGalleryFocusIndex(nextIndex);
        scrollToGalleryItem(nextIndex);
      }
    },
    [gallery.length, galleryFocusIndex, handleClose, lightboxIndex, scrollToGalleryItem],
  );

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !isClient) {
    return null;
  }

  const setGalleryRef = (index: number) => (element: HTMLElement | null) => {
    galleryRefs.current[index] = element;
  };

  return createPortal(
    <>
      <div
        className="modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
        onClick={handleClose}
      >
        <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
          <header className="modal-header">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={project.status} />
                  {project.projectType && (
                    <>
                      <span className="text-zinc-700" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                        {project.projectType}
                      </span>
                    </>
                  )}
                </div>
                <h2
                  id="project-detail-title"
                  className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[1.75rem]"
                >
                  {project.name}
                </h2>
                <p className="project-body mt-3 max-w-3xl text-sm leading-relaxed sm:text-base">
                  {project.longDescription ?? project.description}
                </p>

                {project.features && project.features.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.features.map((feature) => (
                      <li
                        key={feature}
                        className="rounded-md border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300 sm:text-sm"
                      >
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}

                {project.tech && project.tech.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tech.map((item) => (
                      <span key={item} className="tech-tag">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="modal-close flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#14141c] text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                aria-label="Stäng projektdetaljer"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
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
            {gallery.length > 0 && (
              <ProjectScreenshotGallery
                gallery={gallery}
                setItemRef={setGalleryRef}
                onImageClick={setLightboxIndex}
              />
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
