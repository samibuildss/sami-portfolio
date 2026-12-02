"use client";

import Image from "next/image";
import { useState } from "react";
import { garvis } from "@/data/garvis";
import ImageLightbox from "./ImageLightbox";
import type { ProjectScreenshot } from "@/data/projects";

const fullShot: ProjectScreenshot = {
  src: garvis.screenshot.src,
  alt: garvis.screenshot.alt,
  title: "Översikt",
  width: garvis.screenshot.width,
  height: garvis.screenshot.height,
  displayMode: "overview",
};

export default function GarvisVisual() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="garvis-visual border-b border-white/8 bg-[#0a0a0e] lg:border-r lg:border-b-0">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block aspect-[16/11] w-full cursor-zoom-in overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0e]"
          aria-label="Förstora skärmbild av JARVIS-gränssnittet"
        >
          <Image
            src={garvis.screenshot.cardSrc}
            alt={garvis.screenshot.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            quality={92}
            className="object-contain object-top p-2 transition-transform duration-300 group-hover:scale-[1.02] sm:p-3"
          />
        </button>
        <figcaption className="border-t border-white/8 px-4 py-2 text-center text-[11px] leading-snug text-zinc-500 sm:px-5 sm:text-xs">
          {garvis.screenshot.caption}
          <span className="mt-1 block text-zinc-600">Klicka för att förstora.</span>
        </figcaption>
      </figure>

      {open && (
        <ImageLightbox
          gallery={[fullShot]}
          activeIndex={0}
          onClose={() => setOpen(false)}
          onChangeIndex={() => undefined}
        />
      )}
    </>
  );
}