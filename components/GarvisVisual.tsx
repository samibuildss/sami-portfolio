"use client";

import Image from "next/image";
import { useState } from "react";
import { garvis } from "@/data/garvis";
import ImageLightbox from "./ImageLightbox";
import type { ProjectScreenshot } from "@/data/projects";

const conceptShot: ProjectScreenshot = {
  src: garvis.conceptImage.src,
  alt: garvis.conceptImage.alt,
  title: garvis.conceptImage.title,
  width: garvis.conceptImage.width,
  height: garvis.conceptImage.height,
};

export default function GarvisVisual() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="garvis-visual">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="garvis-visual__button"
          aria-label="Förstora GARVIS-konceptbilden"
        >
          <Image
            src={garvis.conceptImage.src}
            alt={garvis.conceptImage.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 780px"
            quality={90}
            priority
            className="garvis-visual__image"
          />
          <span className="garvis-visual__hint">
            Förstora
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0zM10.5 7.5v6M7.5 10.5h6"
              />
            </svg>
          </span>
        </button>
        <figcaption className="garvis-visual__caption">
          <span className="garvis-visual__tag">Konceptbild</span>
          <span>{garvis.conceptImage.caption}</span>
          <span className="garvis-visual__click">Klicka för att förstora.</span>
        </figcaption>
      </figure>

      {open && (
        <ImageLightbox
          gallery={[conceptShot]}
          activeIndex={0}
          onClose={() => setOpen(false)}
          onChangeIndex={() => undefined}
        />
      )}
    </>
  );
}
