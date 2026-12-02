"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { garvis } from "@/data/garvis";
import { useIsClient } from "@/lib/use-is-client";
import StatusBadge from "./StatusBadge";

type GarvisDetailModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function GarvisDetailModal({
  isOpen,
  onClose,
}: GarvisDetailModalProps) {
  const isClient = useIsClient();
  const { readMore } = garvis;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    },
    [onClose],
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
  }, [handleKeyDown, isOpen]);

  if (!isOpen || !isClient) return null;

  return createPortal(
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="garvis-detail-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <header className="modal-header">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-3">
                <StatusBadge status={garvis.status} emphasized />
              </div>
              <h2
                id="garvis-detail-title"
                className="text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                {garvis.name}
              </h2>
              <p className="mt-2 text-sm font-medium text-indigo-200/90 sm:text-base">
                {garvis.subtitle}
              </p>
              <p className="project-body mt-4 text-sm leading-relaxed sm:text-base">
                {readMore.intro}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="modal-close flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#14141c] text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              aria-label="Stäng"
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
    <div className="space-y-8 pb-2">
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
    </div>
  );
}