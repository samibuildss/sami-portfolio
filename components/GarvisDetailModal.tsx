"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { garvis } from "@/data/garvis";
import { contactLinks } from "@/lib/contact";
import { useIsClient } from "@/lib/use-is-client";
import StatusBadge from "./StatusBadge";

type GarvisDetailModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function GarvisDetailModal({
  isOpen,
  onClose,
}: GarvisDetailModalProps) {
  const isClient = useIsClient();
  const { readMore } = garvis;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(() => onClose(), [onClose]);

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

  if (!isOpen || !isClient) return null;

  return createPortal(
    <div className="modal-overlay" onClick={handleClose} role="presentation">
      <div
        ref={panelRef}
        className="modal-panel modal-panel--text"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garvis-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div className="modal-header__row">
            <div className="modal-header__text">
              <div className="modal-meta">
                <StatusBadge status={garvis.status} emphasized />
              </div>
              <h2 id="garvis-detail-title" className="modal-title">
                {garvis.name}
              </h2>
              <p className="modal-subtitle">{garvis.subtitle}</p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              className="modal-close"
              aria-label="Stäng GARVIS-information"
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

        <div className="modal-body modal-body--text">
          <p className="project-body garvis-modal__intro">{readMore.intro}</p>
          <GarvisDetailBody readMore={readMore} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function GarvisDetailBody({
  readMore,
}: {
  readMore: typeof garvis.readMore;
}) {
  const sections = [readMore.whatItShouldDo, readMore.howIImagineUsingIt];

  return (
    <div className="garvis-modal__sections">
      {sections.map((section) => (
        <section key={section.title}>
          <h3 className="garvis-modal__section-title">{section.title}</h3>
          <ul className="garvis-modal__list">
            {section.items.map((item) => (
              <li key={item}>
                <span className="project-modal__bullet" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="garvis-modal__disclaimer">{readMore.disclaimer}</p>
      <div className="project-modal__cta garvis-modal__cta">
        <p className="project-modal__cta-title">Vill du prata om GARVIS?</p>
        <p className="project-modal__cta-copy">
          Berätta vad du bygger eller vad du vill testa tillsammans.
        </p>
        <div className="project-modal__cta-actions">
          <a
            href={contactLinks.garvis}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Mejla via Gmail
          </a>
          <a href={contactLinks.garvisMailto} className="btn-secondary">
            Öppna i din mejlapp
          </a>
        </div>
      </div>
    </div>
  );
}
