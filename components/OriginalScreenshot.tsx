"use client";

import { useState } from "react";
import type { ProjectScreenshot } from "@/data/projects";

type OriginalScreenshotProps = {
  screenshot: ProjectScreenshot;
  className?: string;
  loading?: "eager" | "lazy";
  onClick?: () => void;
};

export default function OriginalScreenshot({
  screenshot,
  className = "",
  loading = "lazy",
  onClick,
}: OriginalScreenshotProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex min-h-32 w-full items-center justify-center px-4 py-10 text-center text-sm text-zinc-500">
        Bilden kunde inte laddas
      </div>
    );
  }

  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- original files for maximum sharpness in modal/lightbox
    <img
      src={screenshot.src}
      alt={screenshot.alt}
      width={screenshot.width}
      height={screenshot.height}
      loading={loading}
      decoding="async"
      draggable={false}
      className={className}
      onError={() => setFailed(true)}
    />
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full cursor-zoom-in border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
        aria-label={`Visa ${screenshot.title} i full storlek`}
      >
        {image}
      </button>
    );
  }

  return image;
}
