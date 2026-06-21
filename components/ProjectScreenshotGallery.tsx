"use client";

import type { ProjectScreenshot } from "@/data/projects";
import OriginalScreenshot from "./OriginalScreenshot";

type ProjectScreenshotGalleryProps = {
  gallery: ProjectScreenshot[];
  onImageClick: (index: number) => void;
  setItemRef?: (index: number) => (element: HTMLElement | null) => void;
};

function ScreenshotImage({
  screenshot,
  index,
  onImageClick,
}: {
  screenshot: ProjectScreenshot;
  index: number;
  onImageClick: (index: number) => void;
}) {
  const imageClassName =
    screenshot.displayMode === "overview"
      ? "screenshot-card__image screenshot-card__image--overview"
      : "screenshot-card__image";

  const image = (
    <OriginalScreenshot
      screenshot={screenshot}
      loading={index === 0 ? "eager" : "lazy"}
      className={imageClassName}
      onClick={() => onImageClick(index)}
    />
  );

  if (screenshot.displayMode === "scroll") {
    return <div className="screenshot-card__scroll">{image}</div>;
  }

  return image;
}

export default function ProjectScreenshotGallery({
  gallery,
  onImageClick,
  setItemRef,
}: ProjectScreenshotGalleryProps) {
  if (!gallery.length) return null;

  return (
    <div className="modal-gallery">
      <p className="modal-gallery__label">Skärmdumpar · klicka för att förstora</p>

      <div className="modal-gallery__stack">
        {gallery.map((screenshot, index) => (
          <figure
            key={`${index}-${screenshot.src}`}
            ref={setItemRef?.(index)}
            className={`screenshot-card${
              screenshot.displayMode === "overview"
                ? " screenshot-card--overview"
                : ""
            }${
              screenshot.displayMode === "scroll" ? " screenshot-card--scroll" : ""
            }`}
          >
            <div className="screenshot-card__top">
              <span className="screenshot-card__counter" aria-hidden="true">
                {index + 1} / {gallery.length}
              </span>
            </div>

            <ScreenshotImage
              screenshot={screenshot}
              index={index}
              onImageClick={onImageClick}
            />

            <figcaption className="screenshot-card__caption">
              {screenshot.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
