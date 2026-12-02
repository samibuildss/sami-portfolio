"use client";

import { useState } from "react";
import GarvisDetailModal from "./GarvisDetailModal";
import ProjectLinkButton from "./ProjectLinkButton";

export default function GarvisReadMoreButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ProjectLinkButton
        label="Läs mer"
        variant="secondary"
        onClick={() => setOpen(true)}
        className="mt-5"
      />
      <GarvisDetailModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}