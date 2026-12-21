"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/data/projects";
import { projectContactLinks } from "@/lib/contact";
import { useIsClient } from "@/lib/use-is-client";
import ImageLightbox from "./ImageLightbox";
import ProjectScreenshotGallery from "./ProjectScreenshotGallery";
import StatusBadge, { distinctProjectType } from "./StatusBadge";

type ProjectDetailModalProps = {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// History state marker for the lightbox layer above the project dialog. It
// gives the lightbox its own history entry, so that Back closes only the
// lightbox and keeps the project dialog open.
const LIGHTBOX_HISTORY_KEY = "projekt-lightbox";

export default function ProjectDetailModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailModalProps) {
  const isClient = useIsClient();

  if (!isOpen || !isClient) return null;

  return <ProjectDetailDialog project={project} onClose={onClose} />;
}

function ProjectDetailDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const lightboxOpenRef = useRef(false);
  const galleryIndexRef = useRef(0);

  const gallery = project.gallery ?? [];
  const safeGalleryIndex = gallery.length
    ? Math.min(galleryIndex, gallery.length - 1)
    : 0;

  useEffect(() => {
    lightboxOpenRef.current = lightboxIndex !== null;
  }, [lightboxIndex]);

  useEffect(() => {
    galleryIndexRef.current = safeGalleryIndex;
  }, [safeGalleryIndex]);

  // Keeps the lightbox in sync with its own history entry. Back and forward
  // between the lightbox entry and the dialog entry open and close only the
  // lightbox layer; the dialog stays mounted with its image and scroll.
  useEffect(() => {
    const syncFromHistory = () => {
      const state = window.history.state as Record<string, unknown> | null;
      const wantsLightbox = state?.[LIGHTBOX_HISTORY_KEY] === project.id;
      if (wantsLightbox) {
        setLightboxIndex((current) => current ?? galleryIndexRef.current);
      } else {
        setLightboxIndex(null);
      }
    };

    syncFromHistory();
    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, [project.id]);

  const handleClose = useCallback(() => {
    const state = window.history.state as Record<string, unknown> | null;
    if (state?.[LIGHTBOX_HISTORY_KEY] === project.id) {
      // Close both layers at once if the dialog itself is closed while the
      // lightbox entry is the current one.
      setLightboxIndex(null);
      window.history.go(-2);
      return;
    }

    setLightboxIndex(null);
    onClose();
  }, [onClose, project.id]);

  // The gallery and the lightbox share the same index, so closing the
  // lightbox keeps the image the visitor last looked at. Changing image or
  // zoom level never adds a history entry.
  const handleLightboxChange = useCallback((index: number) => {
    setLightboxIndex(index);
    setGalleryIndex(index);
  }, []);

  const handleOpenLightbox = useCallback(
    (index: number) => {
      setGalleryIndex(index);
      setLightboxIndex(index);

      const current = window.history.state;
      const state =
        current && typeof current === "object"
          ? (current as Record<string, unknown>)
          : {};
      if (state[LIGHTBOX_HISTORY_KEY] !== project.id) {
        window.history.pushState(
          { ...state, [LIGHTBOX_HISTORY_KEY]: project.id },
          "",
          window.location.href,
        );
      }
    },
    [project.id],
  );

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    const state = window.history.state as Record<string, unknown> | null;
    if (state?.[LIGHTBOX_HISTORY_KEY] === project.id) {
      window.history.back();
    }
  }, [project.id]);

  useEffect(() => {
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
  }, [handleClose]);

  const metaType = distinctProjectType(project.status, project.projectType);
  const features = project.features ?? [];
  const projectContact = projectContactLinks(project.name);

  return createPortal(
    <>
      <div className="modal-overlay" onClick={handleClose} role="presentation">
        <div
          ref={panelRef}
          className="modal-panel modal-panel--project"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="modal-header">
            <div className="modal-header__row">
              <div className="modal-header__text">
                <div className="modal-meta">
                  <StatusBadge status={project.status} />
                  {metaType && (
                    <span className="project-meta-type">{metaType}</span>
                  )}
                </div>
                <h2 id="project-detail-title" className="modal-title">
                  {project.name}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                className="modal-close"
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

          <div className="modal-body modal-body--project">
            <div className="project-modal__layout">
              <div className="project-modal__intro">
                <p className="project-body project-modal__text">
                  {project.longDescription ?? project.description}
                </p>

                <p className="project-status-note">{project.statusNote}</p>

                {(project.toolUrl || project.demoToolUrl) && (
                  <div className="flex flex-col items-start gap-1.5">
                    <a
                      href={project.toolUrl ?? project.demoToolUrl}
                      className="btn-primary min-h-[44px] px-4 py-2.5 text-[0.84rem]"
                    >
                      {project.toolUrl ? "Öppna verktyget" : "Testa demon"}
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14M13 6l6 6-6 6"
                        />
                      </svg>
                    </a>
                    <p className="text-[0.78rem] leading-relaxed text-[#b9b4a4]">
                      {project.toolUrl
                        ? "Fungerar i webbläsaren. Uppgifterna stannar på din enhet."
                        : project.demoNote ??
                          "Demoläge – inga riktiga uppgifter skickas."}
                    </p>
                  </div>
                )}

                {project.howToUse && project.howToUse.length > 0 && (
                  <div className="project-modal__features">
                    <h3 className="modal-section-label">Så testar du</h3>
                    <ul>
                      {project.howToUse.map((step) => (
                        <li key={step}>
                          <span
                            className="project-modal__bullet"
                            aria-hidden="true"
                          />
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {features.length > 0 && (
                  <div className="project-modal__features">
                    <h3 className="modal-section-label">Det här gör den</h3>
                    <ul>
                      {features.map((feature) => (
                        <li key={feature}>
                          <span
                            className="project-modal__bullet"
                            aria-hidden="true"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {gallery.length > 0 && (
                <div className="project-modal__gallery">
                  <ProjectScreenshotGallery
                    gallery={gallery}
                    activeIndex={safeGalleryIndex}
                    onActiveIndexChange={setGalleryIndex}
                    onImageClick={handleOpenLightbox}
                  />
                </div>
              )}

              <div className="project-modal__cta">
                <p className="project-modal__cta-title">
                  Vill du prata om {project.name}?
                </p>
                <p className="project-modal__cta-copy">
                  Berätta vad du bygger eller vad du vill testa tillsammans.
                </p>
                <div className="project-modal__cta-actions">
                  <a
                    href={projectContact.gmail}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Mejla via Gmail
                  </a>
                  <a href={projectContact.mailto} className="btn-secondary">
                    Öppna i din mejlapp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxIndex !== null && gallery.length > 0 && (
        <ImageLightbox
          gallery={gallery}
          activeIndex={Math.min(lightboxIndex, gallery.length - 1)}
          onClose={closeLightbox}
          onChangeIndex={handleLightboxChange}
        />
      )}
    </>,
    document.body,
  );
}
