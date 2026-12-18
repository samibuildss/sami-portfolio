"use client";

import Image from "next/image";
import { useState } from "react";
import { garvis } from "@/data/garvis";
import type { ProjectScreenshot } from "@/data/projects";
import ImageLightbox from "./ImageLightbox";

const flow = garvis.pdfFlow;
const shots: ProjectScreenshot[] = flow.steps.map((step) => step.image);

export default function GarvisFlow() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div id="garvis-flode" className="border-t border-white/8 p-5 sm:p-7">
      <p className="text-xs font-semibold tracking-[0.14em] text-indigo-300 uppercase">
        Demo · lokalt provat flöde
      </p>
      <h3 className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl">
        {flow.title}
      </h3>
      <p className="project-body readable-copy mt-2 text-sm leading-relaxed sm:text-[0.95rem]">
        {flow.intro}
      </p>
      <p className="mt-3 text-xs font-medium text-zinc-400 sm:text-sm">
        Flödet: Uppdrag <span aria-hidden="true">→</span> Granskning och
        godkännande <span aria-hidden="true">→</span> Resultat{" "}
        <span aria-hidden="true">→</span> Mejlutkast
      </p>

      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
        {flow.steps.map((step, index) => (
          <li key={step.label}>
            <article className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0c0c10]">
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Förstora bilden: ${step.label}`}
                className="block w-full cursor-zoom-in border-b border-white/8 bg-[#0a0a0e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 focus-visible:ring-inset"
              >
                <Image
                  src={step.image.src}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 270px"
                  quality={92}
                  className="h-auto w-full"
                />
              </button>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-indigo-300 uppercase">
                  Steg {index + 1} av {flow.steps.length}
                </p>
                <h4 className="mt-1 text-sm font-semibold text-white sm:text-base">
                  {step.label}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  {step.caption}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <p className="mt-4 text-xs leading-relaxed text-zinc-500">
        Skärmbilder från ett lokalt provat flöde med syntetiska testfiler.
        Prototypens arbetsnamn är JARVIS, så det namnet syns i gränssnittet.
        Klicka på en bild för att förstora. Konceptbilden ovan visar riktningen,
        inte ett färdigt produktgränssnitt.
      </p>

      {openIndex !== null && (
        <ImageLightbox
          gallery={shots}
          activeIndex={openIndex}
          onClose={() => setOpenIndex(null)}
          onChangeIndex={setOpenIndex}
        />
      )}
    </div>
  );
}
