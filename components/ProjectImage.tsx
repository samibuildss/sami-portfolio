"use client";

import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/data/projects";

type ProjectImageProps = {
  project: Project;
  height?: "card" | "compact" | "sm" | "md" | "lg" | "xl" | "flagship";
};

const IMAGE_SIZES = "(max-width: 768px) 100vw, 1200px";

const heightStyles = {
  card: "aspect-[16/10] w-full",
  compact: "h-56 sm:h-[260px]",
  sm: "h-44 sm:h-48",
  md: "h-60 sm:h-72",
  lg: "h-72 sm:h-80 lg:h-[22rem]",
  xl: "h-72 sm:h-80 lg:h-[28rem]",
  flagship: "h-72 sm:h-96 lg:h-[30rem]",
};

export default function ProjectImage({
  project,
  height = "md",
}: ProjectImageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const screenshot = project.coverImage ?? project.gallery?.[0];
  const isCompact = height === "compact" || height === "card";

  const frameClassName = isCompact
    ? "relative h-full w-full overflow-hidden rounded-xl border border-white/10 bg-[#0c0c10] shadow-md shadow-black/20 transition-all duration-300 group-hover:border-white/20 group-hover:shadow-lg group-hover:shadow-black/30"
    : "group/image relative h-full w-full overflow-hidden rounded-xl border border-white/12 bg-[#0c0c10] shadow-lg shadow-black/30 transition-all duration-300 group-hover:border-white/20 group-hover:shadow-xl group-hover:shadow-black/40";

  if (screenshot) {
    return (
      <div className={`relative ${heightStyles[height]}`}>
        <div className={frameClassName}>
          {imageFailed ? (
            <div className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-zinc-500">
              Bilden kunde inte laddas
            </div>
          ) : (
            <>
              <Image
                src={screenshot.src}
                alt={screenshot.alt}
                fill
                priority={
                  isCompact ||
                  height === "xl" ||
                  height === "lg" ||
                  height === "flagship"
                }
                sizes={isCompact ? IMAGE_SIZES : "(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 800px"}
                quality={95}
                className={`project-image-bright image-zoom ${
                  screenshot.dark ? "project-image-dark" : ""
                } ${isCompact ? "object-cover" : "object-contain p-0.5"}`}
                style={
                  isCompact && screenshot.coverPosition
                    ? { objectPosition: screenshot.coverPosition }
                    : undefined
                }
                onError={() => setImageFailed(true)}
              />
              {isCompact && (
                <div
                  className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 transition-all duration-300 group-hover:ring-white/20"
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  if (isCompact) {
    return (
      <div className={`relative ${heightStyles[height]}`}>
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-[#0c0c10] text-sm text-zinc-500">
          Ingen bild tillgänglig
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${heightStyles[height]}`}>
      <div
        className={`relative h-full w-full overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br opacity-50 ${project.gradient}`}
      >
        <div className="absolute inset-0 bg-[#0c0c10]/50" />
        <div className="absolute top-3 right-3">
          <span className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[10px] font-medium tracking-wide text-zinc-500 uppercase sm:text-xs">
            Bild kommer snart
          </span>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium tracking-wider text-white/20 uppercase">
            {project.name}
          </span>
        </div>
      </div>
    </div>
  );
}
