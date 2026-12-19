"use client";

import { useEffect } from "react";
import { projectHref, useProjectDialog } from "@/lib/project-dialog";
import GarvisDetailModal from "./GarvisDetailModal";
import ProjectLinkButton from "./ProjectLinkButton";

export default function GarvisReadMoreButton() {
  const { open, openDialog, closeDialog } = useProjectDialog("garvis");

  useEffect(() => {
    const onOpenRequest = (event: Event) => {
      if ((event as CustomEvent<string>).detail === "garvis") openDialog();
    };
    window.addEventListener("project-dialog:request-open", onOpenRequest);
    return () =>
      window.removeEventListener("project-dialog:request-open", onOpenRequest);
  }, [openDialog]);

  return (
    <>
      <ProjectLinkButton
        href={projectHref("garvis")}
        label="Läs om GARVIS"
        variant="secondary"
        onClick={openDialog}
        className="mt-1"
      />
      <GarvisDetailModal isOpen={open} onClose={closeDialog} />
    </>
  );
}
