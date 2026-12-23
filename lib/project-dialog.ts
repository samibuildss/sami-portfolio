"use client";

import { useCallback, useEffect, useState } from "react";
import { readHistoryState, replaceHistoryState } from "./internal-entry";

const PARAM = "projekt";
export const DIALOG_IMAGE_KEY = "projektBild";
export const DIALOG_SCROLL_KEY = "projektScroll";
export const LIGHTBOX_HISTORY_KEY = "projekt-lightbox";
export const LIGHTBOX_IMAGE_KEY = "projektLightboxBild";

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
 *
 * An open dialog that was pushed from the portfolio keeps its history entry.
 * Closing it goes back in history, which removes the entry, restores the page
 * scroll and lets Forward reopen the dialog. A direct `?projekt=` visit has no
 * internal marker, so closing it only cleans the URL with replaceState and
 * never sends the visitor out of the site.
 */
export function useProjectDialog(id: string) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setOpen(readProjectParam() === id);
    };

    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [id]);

  const openDialog = useCallback(() => {
    if (readProjectParam() === id) {
      setOpen(true);
      return;
    }

    replaceHistoryState({ portfolioScroll: Math.round(window.scrollY) });
    const current = readHistoryState();
    delete current[LIGHTBOX_HISTORY_KEY];
    delete current[LIGHTBOX_IMAGE_KEY];
    delete current[DIALOG_SCROLL_KEY];
    window.history.pushState(
      { ...current, [PARAM]: id },
      "",
      urlWithProject(id),
    );
    setOpen(true);
  }, [id]);

  const closeDialog = useCallback(() => {
    if (readProjectParam() !== id) {
      setOpen(false);
      return;
    }

    const state = readHistoryState();
    setOpen(false);

    if (state[PARAM] === id) {
      // The dialog entry was pushed from the portfolio. Going back removes
      // that entry instead of replacing it, so no duplicate portfolio entry
      // is left behind and Forward still reopens the dialog.
      window.history.back();
      return;
    }

    // Direct link: clean the URL in place and keep the browser's normal
    // history behaviour.
    delete state[PARAM];
    delete state[DIALOG_IMAGE_KEY];
    delete state[DIALOG_SCROLL_KEY];
    delete state[LIGHTBOX_HISTORY_KEY];
    delete state[LIGHTBOX_IMAGE_KEY];
    replaceHistoryState(state, urlWithProject(null));
  }, [id]);

  return { open, openDialog, closeDialog };
}
