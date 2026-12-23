"use client";

import { useEffect } from "react";
import { readHistoryState, replaceHistoryState } from "@/lib/internal-entry";

const SCROLL_KEY = "portfolioScroll";

/**
 * Keeps the portfolio's page scroll in the current history entry and restores
 * it explicitly when the page is shown again from history or reload. This
 * removes small drift from browser/Next scroll restoration after visiting a
 * tool, demo or project dialog.
 */
export default function PortfolioScrollState() {
  useEffect(() => {
    const onPortfolio = () => window.location.pathname === "/";

    const restore = () => {
      if (!onPortfolio()) return;
      const saved = readHistoryState()[SCROLL_KEY];
      if (typeof saved !== "number" || !Number.isFinite(saved)) return;
      const apply = () => {
        if (!onPortfolio()) return;
        const max = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const top = Math.min(Math.max(Math.round(saved), 0), max);
        window.scrollTo({ top, left: 0, behavior: "instant" });
      };
      apply();
      const frame = window.requestAnimationFrame(apply);
      window.setTimeout(apply, 120);
      window.setTimeout(apply, 350);
      return frame;
    };

    restore();

    const onPopState = () => {
      restore();
    };
    const onPageShow = () => {
      restore();
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("pageshow", onPageShow);

    let raf = 0;
    const save = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (!onPortfolio()) return;
        const y = Math.round(window.scrollY);
        const state = readHistoryState();
        if (state[SCROLL_KEY] === y) return;
        replaceHistoryState({ [SCROLL_KEY]: y });
      });
    };
    window.addEventListener("scroll", save, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("scroll", save);
    };
  }, []);

  return null;
}
