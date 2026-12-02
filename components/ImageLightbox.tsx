"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { ProjectScreenshot } from "@/data/projects";
import { useIsClient } from "@/lib/use-is-client";
import OriginalScreenshot from "./OriginalScreenshot";

type ImageLightboxProps = {
  gallery: ProjectScreenshot[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
};

export default function ImageLightbox({
  gallery,
  activeIndex,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  const isClient = useIsClient();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const screenshot = gallery[activeIndex];
  const total = gallery.length;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  const goPrev = useCallback(() => {
    if (hasPrev) onChangeIndex(activeIndex - 1);
  }, [activeIndex, hasPrev, onChangeIndex]);

  const goNext = useCallback(() => {
    if (hasNext) onChangeIndex(activeIndex + 1);
  }, [activeIndex, hasNext, onChangeIndex]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    },
    [goNext, goPrev, onClose],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [activeIndex]);

  if (!screenshot || !isClient) return null;

  return createPortal(
    <div
      className="lightbox-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${screenshot.title} – förstorad bild`}
      onClick={onClose}
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70"
        aria-label="Stäng förstorad bild"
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

      {hasPrev && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goPrev();
          }}
          className="lightbox-nav lightbox-nav--prev focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70"
          aria-label="Föregående bild"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {hasNext && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goNext();
          }}
          className="lightbox-nav lightbox-nav--next focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70"
          aria-label="Nästa bild"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      <div
        className="flex w-full max-w-[1400px] flex-col items-center px-3"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lightbox-frame">
          <OriginalScreenshot
            key={screenshot.src}
            screenshot={screenshot}
            loading="eager"
            className="lightbox-frame__image"
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <p className="text-sm font-medium text-zinc-300 sm:text-base">
            {screenshot.title}
          </p>
          {total > 1 && (
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-400">
              {activeIndex + 1} / {total}
            </span>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
