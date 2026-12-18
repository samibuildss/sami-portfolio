"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PARAM = "projekt";

function readProjectParam() {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(PARAM);
}

function urlWithProject(id: string | null) {
  const url = new URL(window.location.href);
  if (id === null) {
    url.searchParams.delete(PARAM);
  } else {
    url.searchParams.set(PARAM, id);
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export function projectHref(id: string) {
  return `/?${PARAM}=${encodeURIComponent(id)}`;
}

/**
 * Keeps a project dialog in sync with the `?projekt=` query parameter, so a
 * project can be opened directly, reloaded, and reached with back and forward.
 */
export function useProjectDialog(id: string) {
  const [open, setOpen] = useState(false);
  const pushedRef = useRef(false);

  useEffect(() => {
    const sync = () => {
      const active = readProjectParam();
      if (active !== id) pushedRef.current = false;
      setOpen(active === id);
    };

    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [id]);

  const openDialog = useCallback(() => {
    if (readProjectParam() === id) {
      pushedRef.current = false;
    } else {
      window.history.pushState({ [PARAM]: id }, "", urlWithProject(id));
      pushedRef.current = true;
    }
    setOpen(true);
  }, [id]);

  const closeDialog = useCallback(() => {
    if (readProjectParam() !== id) {
      setOpen(false);
      return;
    }

    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
      setOpen(false);
      return;
    }

    window.history.replaceState(null, "", urlWithProject(null));
    setOpen(false);
  }, [id]);

  return { open, openDialog, closeDialog };
}
