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
    <div id="garvis-flode" className="garvis-flow">
      <div className="garvis-flow__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__num">01.1</span>
            Demo · lokalt provat flöde
          </p>
          <h3 className="garvis-flow__title">{flow.title}</h3>
        </div>
        <p className="garvis-flow__intro">{flow.intro}</p>
      </div>

      <p className="garvis-flow__steps-line">
        Flödet: Uppdrag <span aria-hidden="true">→</span> Granskning och
        godkännande <span aria-hidden="true">→</span> Resultat{" "}
        <span aria-hidden="true">→</span> Mejlutkast
      </p>

      <ol className="garvis-flow__grid">
        {flow.steps.map((step, index) => (
          <li key={step.label} className="garvis-step">
            <article className="garvis-step__card">
              <div className="garvis-step__head">
                <span className="garvis-step__num" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="garvis-step__kicker">
                  Steg {index + 1} av {flow.steps.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Förstora bilden: ${step.label}`}
                className="garvis-step__button"
              >
                <Image
                  src={step.image.src}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 290px"
                  quality={92}
                  className="garvis-step__image"
                />
              </button>
              <div className="garvis-step__body">
                <h4>{step.label}</h4>
                <p>{step.caption}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <p className="garvis-flow__note">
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
