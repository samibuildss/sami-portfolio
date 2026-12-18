"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProjectScreenshot } from "@/data/projects";

type ProjectScreenshotGalleryProps = {
  gallery: ProjectScreenshot[];
  onImageClick: (index: number) => void;
};

const STAGE_SIZES =
  "(max-width: 640px) 92vw, (max-width: 1100px) 80vw, 900px";

export default function ProjectScreenshotGallery({
  gallery,
  onImageClick,
}: ProjectScreenshotGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!gallery.length) return null;

  const safeIndex = Math.min(activeIndex, gallery.length - 1);
  const active = gallery[safeIndex];

  return (
    <figure className="m-0">
      <div className="mb-3 flex items-start justify-between gap-3">
        <figcaption className="min-w-0 text-sm font-medium text-zinc-300">
          {active.title}
        </figcaption>
        <div className="flex shrink-0 items-center gap-2">
          <span className="gallery-stage__zoom">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0zM10.5 7.5v6M7.5 10.5h6"
              />
            </svg>
            Förstora
          </span>
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-xs font-medium text-zinc-400">
            {safeIndex + 1} / {gallery.length}
          </span>
        </div>
      </div>

      <div className="gallery-stage">
        <button
          type="button"
          onClick={() => onImageClick(safeIndex)}
          className="gallery-stage__button"
          aria-label={`Förstora bilden: ${active.title}`}
        >
          <Image
            key={active.src}
            src={active.src}
            alt={active.alt}
            width={active.width}
            height={active.height}
            sizes={STAGE_SIZES}
            quality={90}
            priority={safeIndex === 0}
            className={`gallery-stage__image${
              active.dark ? " project-image-dark" : ""
            }`}
          />
        </button>
      </div>

      {gallery.length > 1 && (
        <div className="gallery-thumbs">
          {gallery.map((screenshot, index) => (
            <button
              key={screenshot.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={index === safeIndex}
              aria-label={`Visa ${screenshot.title}`}
              className="gallery-thumb"
            >
              <Image
                src={screenshot.src}
                alt=""
                width={168}
                height={104}
                sizes="84px"
                quality={75}
                className={`h-full w-full object-cover object-top${
                  screenshot.dark ? " project-image-dark" : ""
                }`}
              />
            </button>
          ))}
        </div>
      )}

      <p className="mt-3 text-xs text-zinc-500">
        Skärmdumpar från projektet. Välj bild ovan eller öppna en bild i full
        storlek.
      </p>
    </figure>
  );
}
