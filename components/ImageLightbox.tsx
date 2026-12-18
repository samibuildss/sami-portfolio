"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectScreenshot } from "@/data/projects";
import { useIsClient } from "@/lib/use-is-client";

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
  const shellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const screenshot = gallery[activeIndex];
  const total = gallery.length;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  const goPrev = useCallback(() => {
    if (!hasPrev) return;
    setZoomed(false);
    onChangeIndex(activeIndex - 1);
  }, [activeIndex, hasPrev, onChangeIndex]);

  const goNext = useCallback(() => {
    if (!hasNext) return;
    setZoomed(false);
    onChangeIndex(activeIndex + 1);
  }, [activeIndex, hasNext, onChangeIndex]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (zoomed) {
        const stage = stageRef.current;
        if (stage) {
          const page = Math.max(120, Math.round(stage.clientHeight * 0.85));
          let nextTop: number | null = null;
          if (event.key === "ArrowDown") nextTop = stage.scrollTop + 64;
          else if (event.key === "ArrowUp") nextTop = stage.scrollTop - 64;
          else if (event.key === "PageDown") nextTop = stage.scrollTop + page;
          else if (event.key === "PageUp") nextTop = stage.scrollTop - page;
          else if (event.key === "Home") nextTop = 0;
          else if (event.key === "End") nextTop = stage.scrollHeight;
          if (nextTop !== null) {
            event.preventDefault();
            stage.scrollTop = nextTop;
            return;
          }
        }
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
      if (event.key !== "Tab") return;

      const focusable = shellRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [goNext, goPrev, onClose, zoomed],
  );

  // Keep the latest handler in a ref, so the focus and scroll setup runs once
  // and does not steal focus when the user changes image.
  const keyHandlerRef = useRef(handleKeyDown);

  useEffect(() => {
    keyHandlerRef.current = handleKeyDown;
  }, [handleKeyDown]);

  // When zoomed, start at the top left so the heading and beginning are shown.
  useEffect(() => {
    if (!zoomed) return;
    const stage = stageRef.current;
    if (!stage) return;
    stage.scrollLeft = 0;
    stage.scrollTop = 0;
  }, [zoomed, activeIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keyHandlerRef.current(event);
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      window.removeEventListener("keydown", onKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, []);

  if (!screenshot || !isClient) return null;

  return createPortal(
    <div
      className="lightbox-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={shellRef}
        className="lightbox-shell"
        role="dialog"
        aria-modal="true"
        aria-label={`${screenshot.title} – förstorad bild`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lightbox-bar">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white sm:text-base">
              {screenshot.title}
            </p>
            <p className="text-xs text-zinc-500">
              {activeIndex + 1} / {total}
              <span className="hidden sm:inline">
                {" "}
                ·{" "}
                {zoomed
                  ? "scrolla för att se hela bilden"
                  : "klicka utanför bilden för att stänga"}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((value) => !value)}
              aria-pressed={zoomed}
              aria-label={
                zoomed ? "Anpassa bilden till skärmen" : "Zooma in bilden"
              }
              className="lightbox-zoom"
            >
              {zoomed ? "Anpassa" : "Zooma in"}
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              aria-label="Stäng förstorad bild"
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
        </div>

        <div
          ref={stageRef}
          className={`lightbox-stage${
            zoomed ? " lightbox-stage--zoomed" : ""
          }`}
          tabIndex={zoomed ? 0 : undefined}
          role={zoomed ? "region" : undefined}
          aria-label={
            zoomed ? "Förstorad bild – scrolla för att se hela bilden" : undefined
          }
        >
          <Image
            key={screenshot.src}
            src={screenshot.src}
            alt={screenshot.alt}
            width={screenshot.width}
            height={screenshot.height}
            sizes="(max-width: 640px) 96vw, 1400px"
            quality={95}
            priority
            className="lightbox-image"
          />
        </div>

        {total > 1 && (
          <div className="lightbox-footer">
            <button
              type="button"
              onClick={goPrev}
              disabled={!hasPrev}
              className="lightbox-nav"
              aria-label="Föregående bild"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Föregående
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!hasNext}
              className="lightbox-nav"
              aria-label="Nästa bild"
            >
              Nästa
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
