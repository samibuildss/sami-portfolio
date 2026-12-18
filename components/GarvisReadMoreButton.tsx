"use client";

import { projectHref, useProjectDialog } from "@/lib/project-dialog";
import GarvisDetailModal from "./GarvisDetailModal";
import ProjectLinkButton from "./ProjectLinkButton";

export default function GarvisReadMoreButton() {
  const { open, openDialog, closeDialog } = useProjectDialog("garvis");

  return (
    <>
      <ProjectLinkButton
        href={projectHref("garvis")}
        label="Läs mer"
        variant="secondary"
        onClick={openDialog}
        className="mt-5"
      />
      <GarvisDetailModal isOpen={open} onClose={closeDialog} />
    </>
  );
}
