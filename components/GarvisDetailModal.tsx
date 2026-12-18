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
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garvis-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <StatusBadge status={garvis.status} emphasized />
              <h2
                id="garvis-detail-title"
                className="mt-2.5 text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                {garvis.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-indigo-200/90">
                {garvis.subtitle}
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              className="modal-close flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#14141c] text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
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

        <div className="modal-body">
          <p className="project-body max-w-2xl text-sm leading-relaxed sm:text-base">
            {readMore.intro}
          </p>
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
    <div className="mt-7 space-y-7 pb-2">
      {sections.map((section) => (
        <section key={section.title}>
          <h3 className="text-sm font-semibold text-white">{section.title}</h3>
          <ul className="mt-3 space-y-2.5">
            {section.items.map((item) => (
              <li
                key={item}
                className="flex gap-2 text-sm leading-relaxed text-zinc-300"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-zinc-500 sm:text-sm">
        {readMore.disclaimer}
      </p>
      <div>
        <a
          href={contactLinks.garvis}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary sm:!w-auto"
        >
          Prata GARVIS och samarbete
        </a>
      </div>
    </div>
  );
}
