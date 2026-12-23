const STORAGE_KEY = "samidev:internal-entry";
export const INTERNAL_ENTRY_KEY = "samidevInternalEntry";

export type HistoryState = Record<string, unknown>;

export function readHistoryState(): HistoryState {
  if (typeof window === "undefined") return {};
  const state = window.history.state;
  return state && typeof state === "object" ? { ...(state as HistoryState) } : {};
}

export function replaceHistoryState(patch: HistoryState, url?: string) {
  if (typeof window === "undefined") return;
  const next = { ...readHistoryState(), ...patch };
  window.history.replaceState(
    next,
    "",
    url ?? `${window.location.pathname}${window.location.search}${window.location.hash}`,
  );
}

function isToolOrDemoHref(href: string) {
  const path = href.split("#")[0].split("?")[0];
  return path.startsWith("/verktyg/") || path.startsWith("/demos/");
}

/**
 * Remembers that an internal tool or demo was opened from the portfolio in
 * this tab. The target page uses the mark to send "Tillbaka till portfolion"
 * through the browser history, so the previous view (card scroll or project
 * dialog) is restored instead of adding a new history entry.
 */
export function markInternalEntry(href: string) {
  if (typeof window === "undefined") return;
  if (!isToolOrDemoHref(href)) return;
  const path = href.split("#")[0].split("?")[0];
  replaceHistoryState({ portfolioScroll: Math.round(window.scrollY) });
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ href: path }),
    );
  } catch {
    // Storage can be blocked in private mode. Navigation still works.
  }
}

export function consumeInternalEntry(pathname: string) {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    window.sessionStorage.removeItem(STORAGE_KEY);
    const parsed = JSON.parse(raw) as { href?: string };
    return parsed.href === pathname;
  } catch {
    return false;
  }
}

/**
 * Marks the current history entry on a tool/demo page when it was reached
 * from an internal link. The mark stays in history.state, so it survives
 * reloads and back/forward navigation.
 */
export function ensureInternalEntryMarked() {
  if (typeof window === "undefined") return;
  const state = readHistoryState();
  if (state[INTERNAL_ENTRY_KEY]) return;
  if (!consumeInternalEntry(window.location.pathname)) return;
  replaceHistoryState({ [INTERNAL_ENTRY_KEY]: true });
}

export function hasInternalEntryMark() {
  if (typeof window === "undefined") return false;
  return Boolean(readHistoryState()[INTERNAL_ENTRY_KEY]);
}
